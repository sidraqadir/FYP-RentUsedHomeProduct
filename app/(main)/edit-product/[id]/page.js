'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, Monitor, Sofa, Wrench, Utensils, MoreHorizontal, Package, ChevronDown, Upload, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from '../../add-product/AddProduct.module.css';
import { api, getImageUrl } from '@/lib/api';

const LocationPickerMap = dynamic(() => import('@/app/components/Map/LocationPickerMap'), { ssr: false });

export default function EditProductPage({ params }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryAttributes, setCategoryAttributes] = useState([]);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState(8);
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState(24.8607);
  const [longitude, setLongitude] = useState(67.0011);
  const [images, setImages] = useState([]); // This will handle new images
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [productId, setProductId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const p = await params;
      setProductId(p.id);
      
      try {
        const [cats, product] = await Promise.all([
          api.get('/categories'),
          api.get(`/products/${p.id}`)
        ]);
        
        setCategories(cats);
        setTitle(product.title);
        setDescription(product.description);
        setPrice(product.pricePerDay);
        setCondition(product.condition);
        setLocation(product.location || '');
        if (product.latitude) setLatitude(Number(product.latitude));
        if (product.longitude) setLongitude(Number(product.longitude));
        setSelectedCategory(product.categoryId);
        setSelectedSubCategoryId(product.subCategoryId);
        setExistingImages(product.images || []);
        
        // Fetch attributes for category
        const attrs = await api.get(`/categoryattributes/bycategory/${product.categoryId}`);
        setCategoryAttributes(attrs);
        
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params]);

  const handleCategorySelect = async (catId) => {
    setSelectedCategory(catId);
    setSelectedSubCategoryId('');
    try {
      const data = await api.get(`/categoryattributes/bycategory/${catId}`);
      setCategoryAttributes(data);
    } catch (err) {
      console.error('Failed to fetch attributes:', err);
      setCategoryAttributes([]);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (existingImages.length + images.length + files.length > 5) {
      alert('Max 5 images allowed');
      return;
    }
    setImages([...images, ...files]);
  };

  const removeNewImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const removeExistingImage = async (imgId) => {
    // Note: There might not be a direct delete image API, so we just handle it on submit or leave it.
    // For now, let's just filter it out from UI.
    setExistingImages(existingImages.filter(img => img.imageId !== imgId));
  };

  const handleSubmit = async () => {
    if (!selectedCategory || !title || !price) {
      alert('Please fill required fields');
      return;
    }

    setSubmitting(true);
    try {
      const productData = {
        title,
        description,
        categoryId: selectedCategory,
        subCategoryId: parseInt(selectedSubCategoryId) || 0,
        condition: parseInt(condition),
        pricePerDay: parseFloat(price),
        status: 'Available',
        location: location,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null
      };

      await api.put(`/products/${productId}`, productData);

      if (images.length > 0) {
        const formData = new FormData();
        images.forEach((img) => formData.append('images', img));
        // The first newly added photo becomes the card's primary photo, so the
        // listing immediately shows the photo selected during editing.
        await api.postFormData(`/products/upload-images/${productId}?isPrimary=true`, formData);
      }

      router.push('/my-listings');
    } catch (err) {
      alert(err.message || 'Failed to update listing');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryIcon = (name) => {
    const icons = { 'Electronics': Monitor, 'Furniture': Sofa, 'Tools': Wrench, 'Kitchen': Utensils };
    return icons[name] || Package;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Loader2 className={styles.spinner} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Edit Product</h1>
      </div>

      <div className={styles.categoryScroll}>
        {categories.map(cat => {
          const Icon = getCategoryIcon(cat.categoryName);
          const isActive = selectedCategory === cat.categoryId;
          return (
            <button 
              key={cat.categoryId} 
              className={`${styles.categoryBtn} ${isActive ? styles.active : ''}`}
              onClick={() => handleCategorySelect(cat.categoryId)}
            >
              <Icon size={16} />
              {cat.categoryName}
            </button>
          );
        })}
      </div>

      <div className={styles.content}>
        <div className={styles.formCard}>
          <label className={styles.formLabel}>Sub-Category <span>*</span></label>
          <div className={styles.selectWrapper}>
            <select 
              className={styles.select} 
              value={selectedSubCategoryId} 
              onChange={(e) => setSelectedSubCategoryId(e.target.value)}
              required
            >
              <option value="" disabled>Select sub-category</option>
              {categoryAttributes.map(attr => (
                <option key={attr.attributeId} value={attr.attributeId}>{attr.name}</option>
              ))}
            </select>
            <ChevronDown size={18} className={styles.chevronIcon} />
          </div>
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Product Images (Max 5)</label>
          <div className={styles.imageGrid}>
            {existingImages.map((img) => (
              <div key={img.imageId} className={styles.imagePreview}>
                <img src={getImageUrl(img)} alt="existing" />
                <button onClick={() => removeExistingImage(img.imageId)} className={styles.removeImage}><X size={12} /></button>
              </div>
            ))}
            {images.map((img, i) => (
              <div key={i} className={styles.imagePreview}>
                <img src={URL.createObjectURL(img)} alt="preview" />
                <button onClick={() => removeNewImage(i)} className={styles.removeImage}><X size={12} /></button>
              </div>
            ))}
            {(existingImages.length + images.length) < 5 && (
              <div className={styles.uploadBox} onClick={() => fileInputRef.current.click()}>
                <Upload size={24} className={styles.uploadIcon} />
                <span>Upload</span>
                <input 
                  type="file" 
                  hidden 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  multiple 
                  accept="image/*" 
                />
              </div>
            )}
          </div>
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Product Title</label>
          <input 
            type="text" 
            placeholder="e.g., Gaming Laptop RTX 3060" 
            className={styles.input} 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Description</label>
          <textarea 
            placeholder="Describe your product in detail..." 
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Price per Day (PKR)</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', fontWeight: '700', color: 'var(--text-muted)' }}>Rs.</span>
            <input 
              type="number" 
              placeholder="0" 
              className={styles.input} 
              style={{ paddingLeft: '45px' }} 
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', marginBottom: '10px' }}>
            <label className={styles.formLabel} style={{ marginBottom: 0 }}>Condition</label>
            <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{condition}/10</span>
          </div>
          <input 
            type="range" min="1" max="10" value={condition} 
            onChange={(e) => setCondition(e.target.value)}
            style={{ width: '100%', accentColor: 'var(--primary)', marginBottom: '5px' }}
          />
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Location</label>
          <input 
            type="text" 
            placeholder="e.g., Karachi, Gulshan-e-Iqbal" 
            className={styles.input} 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className={styles.formCard}>
          <label className={styles.formLabel}>Pinpoint Location on Map</label>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Drag the pin or click on the map to set the exact product location.
          </p>
          <LocationPickerMap
            initialLat={latitude}
            initialLng={longitude}
            initialAddress={location}
            onLocationSelect={({ lat, lng, address }) => {
              setLatitude(lat);
              setLongitude(lng);
              if (address) {
                setLocation(address);
              }
            }}
          />
        </div>

        <button className={styles.submitBtn} onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Updating...' : 'Update Listing'}
        </button>
      </div>
    </div>
  );
}
