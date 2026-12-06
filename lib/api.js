// Requests use a same-origin Next.js rewrite during the demo. It forwards to
// SmarterASP and avoids browser-side CORS/network failures on campus Wi-Fi.
// Set NEXT_PUBLIC_API_URL to a full API URL only when bypassing that proxy.
export const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/backend').replace(/\/$/, '');
export const REQUEST_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS) || 15000;

// Keep image requests on the same backend as API requests.  A hard-coded
// localhost URL works only on the machine running the backend and caused
// uploaded product images to disappear when the API URL was configured for a
// different host/port.
export const IMAGE_BASE_URL = (process.env.NEXT_PUBLIC_IMAGE_BASE_URL || BASE_URL.replace(/\/api$/, '')).replace(/\/$/, '');

/**
 * Robustly constructs an image URL from a relative or absolute path.
 * Handles nulls, property name variations, and redundant slashes.
 */
export const getImageUrl = (imgData) => {
  if (!imgData) return null;

  // If imgData is a product object or image object, extract the string
  const images = Array.isArray(imgData?.images)
    ? imgData.images
    : Array.isArray(imgData?.Images)
      ? imgData.Images
      : Array.isArray(imgData?.productImages)
        ? imgData.productImages
        : [];
  const primaryImage = images.find(image => image?.isPrimary || image?.IsPrimary) || images[0];
  let path = typeof imgData === 'string' ? imgData : (
    imgData?.imageUrl ||
    imgData?.ImageUrl ||
    imgData?.image_url ||
    primaryImage?.imageUrl ||
    primaryImage?.ImageUrl ||
    primaryImage?.image_url
  );

  if (!path || typeof path !== 'string') return null;
  if (path.startsWith('http')) return path;

  // Ensure base URL and path are joined correctly without double/triple slashes
  const base = IMAGE_BASE_URL.endsWith('/') ? IMAGE_BASE_URL.slice(0, -1) : IMAGE_BASE_URL;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  return `${base}${normalizedPath}`;
};


const getHeaders = (includeAuthorization = true) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return {
    'Content-Type': 'application/json',
    ...(includeAuthorization && token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

async function handleResponse(res) {
  if (!res.ok) {
    const errorText = await res.text();
    let errorMessage = 'API Error';
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.message || errorJson.title || errorText;
    } catch (e) {
      errorMessage = errorText || 'API Error';
    }
    throw new Error(errorMessage);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
    });
    return await handleResponse(response);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection and try again.');
    }
    if (error instanceof TypeError && /fetch/i.test(error.message)) {
      throw new Error(`Cannot connect to the server. Please check your internet and restart the app. (${BASE_URL})`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  async get(endpoint) {
    return request(endpoint, { headers: getHeaders() });
  },

  async post(endpoint, data, { authenticated = true } = {}) {
    return request(endpoint, {
      method: 'POST',
      headers: getHeaders(authenticated),
      body: JSON.stringify(data),
    });
  },

  async postFormData(endpoint, formData) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return request(endpoint, {
      method: 'POST',
      headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
      body: formData,
    });
  },

  async put(endpoint, data) {
    return request(endpoint, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
  },

  async delete(endpoint) {
    return request(endpoint, {
      method: 'DELETE',
      headers: getHeaders(),
    });
  },
};

