'use client';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, Monitor, Sofa, Wrench, Utensils, MoreHorizontal, Package, ChevronDown, Upload, X, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './AddProduct.module.css';
import { api, IMAGE_BASE_URL } from '@/lib/api';

const LocationPickerMap = dynamic(() => import('@/app/components/Map/LocationPickerMap'), { ssr: false });

// The current cloud demo database has parent categories but no rows in
// Category_Attributes. Keep Add Product usable until the backend migration is
// deployed; real API data always takes priority over these fallback values.
const FALLBACK_SUBCATEGORIES = {
  Electronics: [
    ['Laptops', 'Brand,Processor,RAM,Storage,Screen Size'],
    ['Smartphones', 'Brand,Model,RAM,Storage,Battery'],
    ['Cameras', 'Brand,Type,Megapixels,Storage Type,Lens'],
    ['Tablets', 'Brand,RAM,Storage,Screen Size,Connectivity'],
    ['Accessories', 'Type,Brand,Compatibility,Color,Condition'],
  ],
  Furniture: [
    ['Bed', 'Size,Material,Type,Color,Condition'],
    ['Sofa', 'Seating Capacity,Material,Type,Color,Condition'],
    ['Dining Table', 'Seating Capacity,Material,Shape,Color,Condition'],
    ['Wardrobe', 'Doors,Material,Size,Color,Condition'],
    ['Chair', 'Type,Material,Color,Adjustable,Condition'],
  ],
  Tools: [
    ['Power Drills & Drivers', 'Drill Type,Voltage,Chuck Size,Maximum RPM,Motor Type'],
    ['Cutting & Sawing Tools', 'Saw Type,Blade Diameter,Maximum Cut Depth,Bevel Capacity,Amperage'],
    ['Fastening Tools', 'Tool Type,Fastener Size,Drive Size,Maximum Torque,Magazine Capacity'],
    ['Sanding & Grinding Tools', 'Sander Type,Pad/Belt Size,Orbit Diameter,Speed,Dust Extraction Port'],
    ['Hand Tool Sets', 'Set Type,Drive System,Material,Piece Count,Case Type'],
  ],
  Kitchen: [
    ['Cookware & Bakeware', 'Material,Heat Source Compatibility,Capacity/Size,Coating Type,Specialty Function'],
    ['Small Kitchen Appliances', 'Appliance Type,Connectivity,Sustainability Rating,Form Factor,Finishes/Colors'],
    ['Tableware & Dinnerware', 'Item Type,Style,Material,Color Palette,Durability'],
    ['Kitchen Organization & Storage', 'Storage Location,Container Type,Specialized Use,Material,Feature'],
    ['Preparation & Culinary Tools', 'Tool Type,Material,Ergonomics,Functional Need,Aesthetic Style'],
  ],
  Others: [
    ['Books', 'Subject,Language,Condition,Author Type,Edition'],
    ['Sports Equipment', 'Sport Type,Brand,Size,Material,Condition'],
    ['Musical Instruments', 'Instrument,Brand,Type,Material,Condition'],
    ['Garden Tools', 'Tool Type,Brand,Material,Size,Condition'],
    ['Baby Items', 'Item Type,Brand,Age Group,Color,Condition'],
  ],
};

const getFallbackSubCategories = (categoryName) =>
  (FALLBACK_SUBCATEGORIES[categoryName] || []).map(([name, attributesList], index) => ({
    attributeId: `fallback-${index + 1}`,
    name,
    type: 'Select',
    attributesList,
    isFallback: true,
  }));

const getAttributeOptions = (attrName, categoryName, subCategoryName) => {
  const name = attrName.toLowerCase().replace(/\s+/g, '');
  const cat = categoryName || '';
  const sub = subCategoryName || '';

  // =====================================================
  // LAPTOPS
  // =====================================================
  const subValue = sub.toLowerCase().trim();
const nameValue = name.toLowerCase().trim();

if (subValue.includes('laptops')) {

  if (nameValue.includes('brand')) {
    return ['Dell', 'HP', 'Lenovo', 'ASUS', 'Apple MacBook'];
  }

  if (nameValue.includes('processor')) {
    return [
      'Intel Core i5 11th Gen',
      'Intel Core i7 12th Gen',
      'AMD Ryzen 5 5600H',
      'AMD Ryzen 7 6800H',
      'Apple M2 Chip'
    ];
  }

  if (nameValue.includes('ram')) {
    return ['4GB', '8GB', '16GB', '32GB', '64GB'];
  }

  if (nameValue.includes('storage')) {
    return ['128GB SSD', '256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'];
  }

  // ✅ FIXED SCREEN SIZE (more flexible matching)
  if (
    nameValue.includes('screen') ||
    nameValue.includes('display') ||
    nameValue.includes('size')
  ) {
    return [
      '13.6 Inch',
      '14 Inch',
      '15.6 Inch',
      '17.3 Inch',
      '21 Inch'
    ];
  }
}

  // =====================================================
  // SMARTPHONES
  // =====================================================
  if (sub.includes('Smartphones')) {

    if (name.includes('brand')) {
      return ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Google'];
    }

    if (name.includes('model')) {
      return [
        'iPhone 15 Pro',
        'Samsung Galaxy S24',
        'Google Pixel 8',
        'OnePlus 12',
        'Xiaomi 14'
      ];
    }

    if (name.includes('ram')) {
      return ['4GB', '6GB', '8GB', '12GB', '16GB'];
    }

    if (name.includes('storage')) {
      return ['64GB', '128GB', '256GB', '512GB', '1TB'];
    }

    if (name.includes('battery')) {
      return [
        '3000mAh',
        '4000mAh',
        '4500mAh',
        '5000mAh',
        '6000mAh'
      ];
    }
  }

  // =====================================================
  // CAMERAS
  // =====================================================
  if (sub.includes('Cameras')) {

    if (name.includes('brand')) {
      return ['Canon', 'Nikon', 'Sony', 'Fujifilm', 'Panasonic'];
    }

    if (name.includes('type')) {
      return [
        'DSLR',
        'Mirrorless',
        'Action Camera',
        'Compact Camera',
        'Instant Camera'
      ];
    }

    if (name.includes('megapixels')) {
      return [
        '12 MP',
        '24 MP',
        '32 MP',
        '48 MP',
        '64 MP'
      ];
    }

    if (name.includes('storage type')) {
      return [
        'SD Card',
        'Micro SD',
        'CFExpress',
        'Internal Storage',
        'External SSD'
      ];
    }

    if (name.includes('lens')) {
      return [
        '18-55mm',
        '24-70mm',
        '50mm Prime',
        '70-200mm',
        'Wide Angle Lens'
      ];
    }
  }

  // =====================================================
  // TABLETS
  // =====================================================
  if (sub.includes('Tablets')) {

    if (name.includes('brand')) {
      return ['Apple', 'Samsung', 'Lenovo', 'Huawei', 'Xiaomi'];
    }

    if (name.includes('ram')) {
      return ['4GB', '6GB', '8GB', '12GB', '16GB'];
    }

    if (name.includes('storage')) {
      return ['64GB', '128GB', '256GB', '512GB', '1TB'];
    }

    if (name.includes('screen size')) {
      return [
        '8 Inch',
        '10 Inch',
        '11 Inch',
        '12.9 Inch',
        '14 Inch'
      ];
    }

    if (name.includes('connectivity')) {
      return [
        'WiFi',
        'WiFi + Cellular',
        '5G',
        'Bluetooth',
        'USB-C'
      ];
    }
  }

  // =====================================================
  // ACCESSORIES
  // =====================================================
  if (sub.includes('Accessories')) {

    if (name.includes('type')) {
      return [
        'Keyboard',
        'Mouse',
        'Headphones',
        'Charger',
        'Power Bank'
      ];
    }

    if (name.includes('brand')) {
      return ['Logitech', 'Anker', 'Sony', 'Razer', 'Apple'];
    }

    if (name.includes('compatibility')) {
      return [
        'Windows',
        'Mac',
        'Android',
        'iPhone',
        'Universal'
      ];
    }

    if (name.includes('color')) {
      return ['Black', 'White', 'Blue', 'Silver', 'Red'];
    }

    if (name.includes('condition')) {
      return [
        'Brand New',
        'Like New',
        'Excellent',
        'Good',
        'Fair'
      ];
    }
  }
  //furniture
  if (sub.includes('Bed')) {

    if (name.includes('size')) {
      return ['Single', 'Small Double', 'Double', 'Queen Size', 'King Size'];
    }

    if (name.includes('material')) {
      return ['Wood', 'Metal', 'Engineered Wood', 'Iron Frame', 'Upholstered'];
    }

    if (name.includes('type')) {
      return ['Standard Bed', 'Storage Bed', 'Bunk Bed', 'Platform Bed', 'Canopy Bed'];
    }

    if (name.includes('color')) {
      return ['Brown', 'Black', 'White', 'Walnut', 'Grey'];
    }

    if (name.includes('condition')) {
      return ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];
    }
  }

  if (sub.includes('Sofa')) {

    if (name.includes('seatingcapacity') || name.includes('sittingcapacity')) {
      return ['1 Seater', '2 Seater', '3 Seater', '4 Seater', '5+ Seater'];
    }

    if (name.includes('material')) {
      return ['Leather', 'Fabric', 'Velvet', 'Linen', 'Wood Frame'];
    }

    if (name.includes('type')) {
      return ['Recliner Sofa', 'L-Shaped Sofa', 'Sectional Sofa', 'Sofa Set', 'Loveseat'];
    }

    if (name.includes('color')) {
      return ['Black', 'Brown', 'Grey', 'Beige', 'Blue'];
    }

    if (name.includes('condition')) {
      return ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];
    }
  }

  if (sub.includes('Dining Table')) {

    if (name.includes('seatingcapacity') || name.includes('sittingcapacity')) {
      return ['2 Seater', '4 Seater', '6 Seater', '8 Seater', '10 Seater'];
    }

    if (name.includes('material')) {
      return ['Wood', 'Glass', 'Marble', 'Metal', 'Engineered Wood'];
    }

    if (name.includes('shape')) {
      return ['Round', 'Square', 'Rectangular', 'Oval', 'Foldable'];
    }

    if (name.includes('color')) {
      return ['Brown', 'Black', 'White', 'Walnut', 'Grey'];
    }

    if (name.includes('condition')) {
      return ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];
    }
  }

  if (sub.includes('Wardrobe')) {

    if (name.includes('doors')) {
      return ['1 Door', '2 Door', '3 Door', '4 Door', 'Sliding Door'];
    }

    if (name.includes('material')) {
      return ['Wood', 'Engineered Wood', 'Metal', 'Laminate', 'MDF'];
    }

    if (name.includes('size')) {
      return ['Small', 'Medium', 'Large', 'Extra Large', 'Custom Size'];
    }

    if (name.includes('color')) {
      return ['Brown', 'White', 'Black', 'Walnut', 'Grey'];
    }

    if (name.includes('condition')) {
      return ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];
    }
  }

  if (sub.includes('Chair')) {

    if (name.includes('type')) {
      return ['Office Chair', 'Dining Chair', 'Gaming Chair', 'Plastic Chair', 'Wooden Chair'];
    }

    if (name.includes('color')) {
      return ['Black', 'Brown', 'White', 'Grey', 'Blue'];
    }

    if (name.includes('material')) {
      return ['Wood', 'Metal', 'Plastic', 'Leather', 'Fabric'];
    }

    if (name.includes('adjustable')) {
      return ['Yes', 'No', 'Height Adjustable', 'Back Adjustable', 'Armrest Adjustable'];
    }

    if (name.includes('condition')) {
      return ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];
    }
  }

  //tools
  // =====================================================
// POWER DRILLS & DRIVERS
// =====================================================
if (subValue.includes('power drills & drivers')) {

  // DRILL TYPE
  if (
    nameValue.includes('drill') &&
    nameValue.includes('type')
  ) {
    return [
      'Cordless Drill',
      'Corded Drill',
      'Hammer Drill',
      'Impact Drill',
      'Right Angle Drill'
    ];
  }

  // VOLTAGE
  if (nameValue.includes('voltage')) {
    return [
      '12V',
      '18V',
      '20V',
      '24V',
      '36V'
    ];
  }

  // CHUCK SIZE
  if (
    nameValue.includes('chuck')
  ) {
    return [
      '6.5 mm',
      '10 mm',
      '13 mm',
      '16 mm',
      '20 mm'
    ];
  }

  // RPM
  if (
    nameValue.includes('rpm')
  ) {
    return [
      '500 RPM',
      '1000 RPM',
      '1500 RPM',
      '2000 RPM',
      '3000 RPM'
    ];
  }

  // MOTOR TYPE
  if (
    nameValue.includes('motor')
  ) {
    return [
      'Brushed Motor',
      'Brushless Motor',
      'Induction Motor',
      'Universal Motor',
      'High Torque Motor'
    ];
  }
}
// =====================================================
// CUTTING & SAWING TOOLS
// =====================================================

if (subValue.includes('cutting & sawing tools')) {

  // SAW TYPE
  if (
    nameValue.includes('saw') &&
    nameValue.includes('type')
  ) {
    return [
      'Circular Saw',
      'Jigsaw',
      'Miter Saw',
      'Table Saw',
      'Reciprocating Saw'
    ];
  }

  // BLADE DIAMETER
  if (
    nameValue.includes('blade')
  ) {
    return [
      '4 Inch',
      '6 Inch',
      '7.25 Inch',
      '10 Inch',
      '12 Inch'
    ];
  }

  // MAXIMUM CUT DEPTH
  if (
    nameValue.includes('cut') ||
    nameValue.includes('depth')
  ) {
    return [
      '20 mm',
      '40 mm',
      '60 mm',
      '80 mm',
      '100 mm'
    ];
  }

  // BEVEL CAPACITY
  if (
    nameValue.includes('bevel')
  ) {
    return [
      '0°',
      '45°',
      '50°',
      '55°',
      '60°'
    ];
  }

  // AMPERAGE
  if (
    nameValue.includes('amp') ||
    nameValue.includes('amperage')
  ) {
    return [
      '5A',
      '7A',
      '10A',
      '12A',
      '15A'
    ];
  }
}
// =====================================================
// FASTENING TOOLS
// =====================================================


if (subValue.includes('fastening tools')) {

  // TOOL TYPE
  if (
    nameValue.includes('tool') &&
    nameValue.includes('type')
  ) {
    return [
      'Nail Gun',
      'Staple Gun',
      'Rivet Gun',
      'Impact Driver',
      'Screw Gun'
    ];
  }

  // FASTENER SIZE
  if (
    nameValue.includes('fastener') ||
    nameValue.includes('size')
  ) {
    return [
      '6 mm',
      '8 mm',
      '10 mm',
      '12 mm',
      '16 mm'
    ];
  }

  // DRIVE SIZE
  if (
    nameValue.includes('drive')
  ) {
    return [
      '1/4 Inch',
      '3/8 Inch',
      '1/2 Inch',
      '3/4 Inch',
      '1 Inch'
    ];
  }

  // MAXIMUM TORQUE
  if (
    nameValue.includes('torque')
  ) {
    return [
      '100 Nm',
      '200 Nm',
      '300 Nm',
      '400 Nm',
      '600 Nm'
    ];
  }

  // MAGAZINE CAPACITY
  if (
    nameValue.includes('magazine') ||
    nameValue.includes('capacity')
  ) {
    return [
      '20 Nails',
      '50 Nails',
      '100 Nails',
      '150 Nails',
      '200 Nails'
    ];
  }
}
// ==================================================
// SANDING & GRINDING TOOLS
// =====================================================


if (
  subValue.includes('sanding & grinding tools') ||
  subValue.includes('sanding') ||
  subValue.includes('grinding')
) {

  // SANDER TYPE
  if (
    nameValue.includes('sander') &&
    nameValue.includes('type')
  ) {
    return [
      'Orbital Sander',
      'Belt Sander',
      'Detail Sander',
      'Random Orbital Sander',
      'Disc Sander'
    ];
  }

  // PAD / BELT SIZE
  if (
    nameValue.includes('pad') ||
    nameValue.includes('belt') ||
    nameValue.includes('size')
  ) {
    return [
      '75mm',
      '100mm',
      '125mm',
      '150mm',
      '200mm'
    ];
  }

  // ORBIT DIAMETER
  if (
    nameValue.includes('orbit')
  ) {
    return [
      '1.5mm Orbit',
      '2.0mm Orbit',
      '2.5mm Orbit',
      '3.0mm Orbit',
      '5.0mm Orbit'
    ];
  }

  // SPEED
  if (
    nameValue.includes('speed') ||
    nameValue.includes('rpm')
  ) {
    return [
      '5,000 RPM',
      '8,000 RPM',
      '10,000 RPM',
      '12,000 RPM',
      '15,000 RPM'
    ];
  }

  // DUST EXTRACTION
  if (
    nameValue.includes('dust') ||
    nameValue.includes('extraction') ||
    nameValue.includes('port')
  ) {
    return [
      'Yes',
      'No',
      'Built-in Dust Bag',
      'External Vacuum Support',
      'Optional Kit'
    ];
  }
}
// =====================================================
// HAND TOOL SETS
// =====================================================

if (subValue.includes('hand tool')) {

  // SET TYPE
  if (
    nameValue.includes('set') &&
    nameValue.includes('type')
  ) {
    return [
      'Basic Tool Set',
      'Professional Tool Kit',
      'Home Repair Set',
      'Mechanic Tool Set',
      'Electrician Tool Set'
    ];
  }

  // DRIVE SYSTEM
  if (
    nameValue.includes('drive')
  ) {
    return [
      'Hex Drive',
      'Square Drive',
      'Torx Drive',
      'Phillips Drive',
      'Flat Drive'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Chrome Vanadium Steel',
      'Carbon Steel',
      'Stainless Steel',
      'Alloy Steel',
      'Forged Steel'
    ];
  }

  // PIECE COUNT
  if (
    nameValue.includes('piece') ||
    nameValue.includes('count')
  ) {
    return [
      '10 Pieces',
      '25 Pieces',
      '50 Pieces',
      '100 Pieces',
      '200 Pieces'
    ];
  }

  // CASE TYPE
  if (
    nameValue.includes('case')
  ) {
    return [
      'Plastic Case',
      'Metal Box',
      'Hard Shell Case',
      'Portable Bag',
      'Tool Chest'
    ];
  }
}
  //kitchen

if (
  subValue.includes('cookware & bakeware') ||
  subValue.includes('cookware') ||
  subValue.includes('bakeware')
) {

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Stainless Steel',
      'Aluminum',
      'Cast Iron',
      'Ceramic',
      'Carbon Steel'
    ];
  }

  // HEAT SOURCE CAPABILITY
  if (
    nameValue.includes('heat') ||
    nameValue.includes('source')
  ) {
    return [
      'Gas Stove Compatible',
      'Induction Compatible',
      'Electric Stove Compatible',
      'Oven Safe',
      'Halogen Compatible'
    ];
  }

  // CAPACITY / SIZE
  if (
    nameValue.includes('capacity') ||
    nameValue.includes('size')
  ) {
    return [
      '1 Liter',
      '2 Liter',
      '3 Liter',
      '5 Liter',
      '10 Inch'
    ];
  }

  // COATING TYPE
  if (
    nameValue.includes('coating')
  ) {
    return [
      'Non-Stick Coating',
      'Ceramic Coating',
      'Titanium Coating',
      'Enamel Coating',
      'Hard Anodized'
    ];
  }

  // SPECIALTY FUNCTION
  if (
    nameValue.includes('specialty') ||
    nameValue.includes('function')
  ) {
    return [
      'Dishwasher Safe',
      'Microwave Safe',
      'Oven Safe',
      'Stackable Design',
      'Multi-Purpose Cooking'
    ];
  }
}

if (
  subValue.includes('small kitchen appliances') ||
  subValue.includes('kitchen appliances')
) {

  // APPLIANCE TYPE
  if (
    nameValue.includes('appliance') ||
    nameValue.includes('type')
  ) {
    return [
      'Blender',
      'Air Fryer',
      'Microwave Oven',
      'Coffee Maker',
      'Electric Kettle'
    ];
  }

  // CONNECTIVITY
  if (
    nameValue.includes('connectivity')
  ) {
    return [
      'Wi-Fi Enabled',
      'Bluetooth Connectivity',
      'Smart App Control',
      'Voice Assistant Support',
      'No Connectivity'
    ];
  }

  // SUSTAINABILITY RATING
  if (
    nameValue.includes('sustainability') ||
    nameValue.includes('rating')
  ) {
    return [
      'Energy Star Certified',
      'Eco-Friendly',
      'Low Power Consumption',
      'Recyclable Materials',
      'Water Efficient'
    ];
  }

  // FORM FACTOR
  if (
    nameValue.includes('form') ||
    nameValue.includes('factor')
  ) {
    return [
      'Compact',
      'Portable',
      'Countertop',
      'Built-In',
      'Multi-Functional'
    ];
  }

  // FINISHES / COLOR
  if (
    nameValue.includes('finish') ||
    nameValue.includes('color')
  ) {
    return [
      'Black',
      'White',
      'Silver',
      'Matte Grey',
      'Stainless Steel Finish'
    ];
  }
}

if (
  subValue.includes('tableware & dinnerware') ||
  subValue.includes('tableware') ||
  subValue.includes('dinnerware')
) {

  // ITEM TYPE
  if (
    nameValue.includes('item') ||
    nameValue.includes('type')
  ) {
    return [
      'Dinner Plate',
      'Serving Bowl',
      'Soup Plate',
      'Cup & Saucer',
      'Cutlery Set'
    ];
  }

  // STYLE
  if (
    nameValue.includes('style')
  ) {
    return [
      'Modern',
      'Classic',
      'Minimalist',
      'Vintage',
      'Luxury'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Ceramic',
      'Porcelain',
      'Glass',
      'Stoneware',
      'Stainless Steel'
    ];
  }

  // COLOR PALETTE
  if (
    nameValue.includes('color') ||
    nameValue.includes('palette')
  ) {
    return [
      'White & Gold',
      'Black Matte',
      'Pastel Colors',
      'Earth Tones',
      'Multicolor'
    ];
  }

  // DURABILITY
  if (
    nameValue.includes('durability')
  ) {
    return [
      'Scratch Resistant',
      'Chip Resistant',
      'Break Resistant',
      'Microwave Safe',
      'Dishwasher Safe'
    ];
  }
}

if (
  subValue.includes('kitchen organization & storage') ||
  subValue.includes('kitchen organization') ||
  subValue.includes('storage')
) {

  // STORAGE LOCATION
  if (
    nameValue.includes('storage') ||
    nameValue.includes('location')
  ) {
    return [
      'Cabinet Storage',
      'Countertop Storage',
      'Drawer Organizer',
      'Pantry Storage',
      'Wall Mounted Storage'
    ];
  }

  // CONTAINER TYPE
  if (
    nameValue.includes('container') ||
    nameValue.includes('type')
  ) {
    return [
      'Airtight Container',
      'Storage Basket',
      'Glass Jar',
      'Plastic Bin',
      'Spice Rack'
    ];
  }

  // SPECIALIZED USE
  if (
    nameValue.includes('specialized') ||
    nameValue.includes('use')
  ) {
    return [
      'Food Storage',
      'Spice Organization',
      'Utensil Holder',
      'Refrigerator Organizer',
      'Meal Prep Storage'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Plastic',
      'Glass',
      'Stainless Steel',
      'Wood',
      'Bamboo'
    ];
  }

  // FEATURE
  if (
    nameValue.includes('feature')
  ) {
    return [
      'Stackable',
      'Leak Proof',
      'BPA Free',
      'Transparent Design',
      'Space Saving'
    ];
  }
}

if (
  subValue.includes('preparation & culinary tools') ||
  subValue.includes('preparation') ||
  subValue.includes('culinary tools')
) {

  // TOOL TYPE
  if (
    nameValue.includes('tool') ||
    nameValue.includes('type')
  ) {
    return [
      'Chef Knife',
      'Paring Knife',
      'Peeler',
      'Grater',
      'Cutting Board',
      'Whisk',
      'Spatula'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Stainless Steel',
      'Silicone',
      'Wood',
      'Bamboo',
      'Plastic (Food Grade)'
    ];
  }

  // ERGONOMICS
  if (
    nameValue.includes('ergonomic') ||
    nameValue.includes('handle')
  ) {
    return [
      'Soft Grip Handle',
      'Non-Slip Grip',
      'Lightweight Design',
      'Balanced Weight',
      'Comfort Grip'
    ];
  }

  // FUNCTIONAL NEED
  if (
    nameValue.includes('functional') ||
    nameValue.includes('need')
  ) {
    return [
      'Precision Cutting',
      'Mixing & Whisking',
      'Food Preparation',
      'Chopping & Slicing',
      'Multi-Purpose Use'
    ];
  }

  // AESTHETIC STYLE
  if (
    nameValue.includes('aesthetic') ||
    nameValue.includes('style')
  ) {
    return [
      'Modern Minimalist',
      'Classic Stainless Look',
      'Rustic Wooden Finish',
      'Professional Kitchen Style',
      'Colorful Contemporary Design'
    ];
  }
}

  //others

if (
  subValue.includes('books')
) {

  // SUBJECT
  if (
    nameValue.includes('subject')
  ) {
    return [
      'Fiction',
      'Non-Fiction',
      'Science',
      'Technology',
      'History',
      'Self Help',
      'Business',
      'Children Books'
    ];
  }

  // LANGUAGE
  if (
    nameValue.includes('language')
  ) {
    return [
      'English',
      'Urdu',
      'Arabic',
      'Hindi',
      'French',
      'German',
      'Spanish'
    ];
  }

  // CONDITION
  if (
    nameValue.includes('condition')
  ) {
    return [
      'New',
      'Like New',
      'Very Good',
      'Good',
      'Acceptable'
    ];
  }

  // AUTHOR TYPE
  if (
    nameValue.includes('author')
  ) {
    return [
      'Professional Author',
      'Academic Author',
      'Research Scholar',
      'Famous Writer',
      'New Emerging Author'
    ];
  }

  // EDITION
  if (
    nameValue.includes('edition')
  ) {
    return [
      'First Edition',
      'Second Edition',
      'Revised Edition',
      'Latest Edition',
      'Special Edition'
    ];
  }
}

if (
  subValue.includes('sports equipment') ||
  subValue.includes('sports')
) {

  // SPORT TYPE
  if (
    nameValue.includes('sport') ||
    nameValue.includes('type')
  ) {
    return [
      'Cricket',
      'Football',
      'Basketball',
      'Tennis',
      'Badminton',
      'Hockey',
      'Gym Equipment',
      'Fitness Gear'
    ];
  }

  // BRAND
  if (
    nameValue.includes('brand')
  ) {
    return [
      'Nike',
      'Adidas',
      'Puma',
      'Decathlon',
      'Under Armour',
      'Reebok',
      'Wilson',
      'Yonex'
    ];
  }

  // SIZE
  if (
    nameValue.includes('size')
  ) {
    return [
      'Small',
      'Medium',
      'Large',
      'Extra Large',
      'Youth Size',
      'Official Size'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Leather',
      'Rubber',
      'Synthetic',
      'Foam',
      'Plastic',
      'Metal Frame',
      'Carbon Fiber'
    ];
  }

  // CONDITION
  if (
    nameValue.includes('condition')
  ) {
    return [
      'New',
      'Like New',
      'Very Good',
      'Good',
      'Used'
    ];
  }
}

if (
  subValue.includes('musical instruments') ||
  subValue.includes('music')
) {

  // INSTRUMENT
  if (
    nameValue.includes('instrument')
  ) {
    return [
      'Guitar',
      'Piano',
      'Violin',
      'Drum Set',
      'Flute',
      'Saxophone',
      'Keyboard',
      'Ukulele'
    ];
  }

  // BRAND
  if (
    nameValue.includes('brand')
  ) {
    return [
      'Yamaha',
      'Fender',
      'Roland',
      'Casio',
      'Gibson',
      'Ibanez',
      'Pearl',
      'Steinway'
    ];
  }

  // TYPE
  if (
    nameValue.includes('type')
  ) {
    return [
      'String Instrument',
      'Percussion Instrument',
      'Wind Instrument',
      'Keyboard Instrument',
      'Electronic Instrument'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Wood',
      'Metal',
      'Plastic',
      'Brass',
      'Steel',
      'Composite Material'
    ];
  }

  // CONDITION
  if (
    nameValue.includes('condition')
  ) {
    return [
      'New',
      'Like New',
      'Very Good',
      'Good',
      'Used'
    ];
  }
}


if (
  subValue.includes('garden tools') ||
  subValue.includes('garden')
) {

  // TOOL TYPE
  if (
    nameValue.includes('tool') ||
    nameValue.includes('type')
  ) {
    return [
      'Shovel',
      'Rake',
      'Pruning Shears',
      'Hose Pipe',
      'Trowel',
      'Lawn Mower',
      'Garden Fork',
      'Weeder'
    ];
  }

  // BRAND
  if (
    nameValue.includes('brand')
  ) {
    return [
      'Fiskars',
      'Gardena',
      'Black+Decker',
      'Bosch',
      'Stanley',
      'Makita',
      'Greenworks',
      'Wolf-Garten'
    ];
  }

  // MATERIAL
  if (
    nameValue.includes('material')
  ) {
    return [
      'Stainless Steel',
      'Carbon Steel',
      'Aluminum',
      'Plastic Handle',
      'Wood Handle',
      'Rubber Grip'
    ];
  }

  // SIZE
  if (
    nameValue.includes('size')
  ) {
    return [
      'Small',
      'Medium',
      'Large',
      '12 inch',
      '24 inch',
      '36 inch',
      'Adjustable Size'
    ];
  }

  // CONDITION
  if (
    nameValue.includes('condition')
  ) {
    return [
      'New',
      'Like New',
      'Very Good',
      'Good',
      'Used'
    ];
  }
}

if (
  subValue.includes('baby items') ||
  subValue.includes('baby')
) {

  // ITEM TYPE
  if (
    nameValue.includes('item') ||
    nameValue.includes('type')
  ) {
    return [
      'Baby Stroller',
      'Baby Crib',
      'Baby Bottle',
      'Baby Carrier',
      'Baby Walker',
      'Diaper Bag',
      'Baby Monitor',
      'Feeding Chair'
    ];
  }

  // BRAND
  if (
    nameValue.includes('brand')
  ) {
    return [
      'Pampers',
      'Chicco',
      'Fisher-Price',
      'Huggies',
      'Philips Avent',
      'Graco',
      'Babyhug',
      'Mee Mee'
    ];
  }

  // AGE GROUP
  if (
    nameValue.includes('age')
  ) {
    return [
      '0–3 Months',
      '3–6 Months',
      '6–12 Months',
      '1–2 Years',
      '2–4 Years'
    ];
  }

  // COLOR
  if (
    nameValue.includes('color')
  ) {
    return [
      'Pink',
      'Blue',
      'White',
      'Yellow',
      'Green',
      'Pastel Colors',
      'Multicolor'
    ];
  }

  // CONDITION
  if (
    nameValue.includes('condition')
  ) {
    return [
      'New',
      'Like New',
      'Very Good',
      'Good',
      'Used'
    ];
  }
}

  return ['Option 1', 'Option 2', 'Option 3'];
};
export default function AddProductPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [categoryAttributes, setCategoryAttributes] = useState([]);
  const [loadingSubCategories, setLoadingSubCategories] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState(8);
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState(24.8607);
  const [longitude, setLongitude] = useState(67.0011);
  const [hasPinnedLocation, setHasPinnedLocation] = useState(false);
  const [images, setImages] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [attributeValues, setAttributeValues] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const u = JSON.parse(storedUser);
      setUser(u);
      setLocation(u.city || '');
    }

    const fetchCategories = async () => {
      try {
        const data = await api.get('/Categories');
        setCategories(data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const handleCategorySelect = async (catId) => {
    setSelectedCategory(catId);
    setSelectedSubCategory(null);
    setCategoryAttributes([]);
    setAttributeValues({});

    setLoadingSubCategories(true);
    try {
      const data = await api.get(`/Categories/${catId}`);
      const attrs = data.categoryAttributes || data.CategoryAttributes || [];
      const categoryName = categories.find(category => category.categoryId === catId)?.categoryName;
      setSubCategories(attrs.length > 0 ? attrs : getFallbackSubCategories(categoryName));
    } catch (err) {
      console.error('Failed to fetch subcategories:', err);
      const categoryName = categories.find(category => category.categoryId === catId)?.categoryName;
      setSubCategories(getFallbackSubCategories(categoryName));
    } finally {
      setLoadingSubCategories(false);
    }
  };

  const handleSubCategorySelect = (subCatId) => {
    const sub = subCategories.find(s => (s.attributeId || s.AttributeId) == subCatId);
    setSelectedSubCategory(sub);

    const attrList = sub?.attributesList || sub?.AttributesList;
    if (sub && attrList) {
      const attrs = attrList.split(',').map((name, index) => ({
        attributeId: index,
        name: name.trim(),
        type: 'Select'
      }));
      setCategoryAttributes(attrs);

      const initialValues = {};
      attrs.forEach(attr => {
        initialValues[attr.name] = '';
      });
      setAttributeValues(initialValues);
    } else {
      setCategoryAttributes([]);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      alert('Max 5 images allowed');
      return;
    }
    setImages([...images, ...files]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedCategory || !title || !price) {
      alert('Please fill required fields');
      return;
    }

    if (!hasPinnedLocation) {
      alert('Please pin the exact product location on the map before submitting.');
      return;
    }

    const unselected = categoryAttributes.find(attr => !attributeValues[attr.name]);
    if (unselected) {
      alert(`Please select ${unselected.name}`);
      return;
    }

    setSubmitting(true);
    try {
      const productData = {
        title,
        description,
        userId: user.userId || user.id,
        ownerEmail: user.email, 
        categoryId: selectedCategory,
        subCategoryId: selectedSubCategory?.isFallback
          ? 0
          : (selectedSubCategory?.attributeId || selectedSubCategory?.AttributeId || 0),
        condition: parseInt(condition),
        pricePerDay: parseFloat(price),
        status: 'Available',
        location: location,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        quantity: parseInt(quantity),
        attributes: (selectedSubCategory?.isFallback ? [] : Object.entries(attributeValues)).map(([name, value]) => ({
          attributeName: name,
          value: value
        }))
      };

      const res = await api.post('/Products', productData);
      const productId = res.productId || res.ProductId;

      if (images && images.length > 0 && productId) {
        try {
          const formData = new FormData();
          images.forEach((img) => {
            formData.append('images', img);
          });
          await api.postFormData(`/Products/upload-images/${productId}?isPrimary=true`, formData);
        } catch (imgErr) {
          console.error('Image upload failed:', imgErr);
          alert('Product details saved, but image upload encountered an issue: ' + (imgErr.message || 'Please check format'));
        }
      }

      router.push('/my-listings');
    } catch (err) {
      alert(err.message || 'Failed to create listing');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryIcon = (name) => {
    const icons = {
      'Electronics': Monitor,
      'Furniture': Sofa,
      'Tools': Wrench,
      'Kitchen': Utensils,
      'Others': MoreHorizontal
    };
    return icons[name] || Package;
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Add Product</h1>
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
        {!selectedCategory ? (
          <div className={styles.initialCard}>
            <Package size={48} className={styles.iconWrapper} />
            <div className={styles.initialCardTitle}>Select a Category</div>
            <div className={styles.initialCardDesc}>Choose a category to start adding your product</div>
          </div>
        ) : (
          <div>
            <div className={styles.formCard}>
              <label className={styles.formLabel}>Sub-Category <span>*</span></label>
              <div className={styles.selectWrapper}>
                <select
                  className={styles.select}
                  value={selectedSubCategory?.attributeId || selectedSubCategory?.AttributeId || ''}
                  onChange={(e) => handleSubCategorySelect(e.target.value)}
                  required
                  disabled={loadingSubCategories}
                >
                  <option value="" disabled>{loadingSubCategories ? 'Loading subcategories...' : 'Select sub-category'}</option>
                  {subCategories.map(sub => (
                    <option key={sub.attributeId || sub.AttributeId} value={sub.attributeId || sub.AttributeId}>
                      {sub.name || sub.Name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} className={styles.chevronIcon} />
              </div>
              {subCategories.length === 0 && !loadingSubCategories && (
                <div style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '5px' }}>
                  No sub-categories found for this category in database.
                </div>
              )}
            </div>

            {categoryAttributes.length > 0 && (
              <div className={styles.formCard}>
                <label className={styles.formLabel}>Additional Details</label>
                {categoryAttributes.map(attr => {
                  const categoryName = categories.find(c => c.categoryId === selectedCategory)?.categoryName || '';
                  const options = getAttributeOptions(
                    attr.name,
                    categoryName,
                    selectedSubCategory?.name || selectedSubCategory?.Name || ''
                  );

                  return (
                    <div key={attr.attributeId} style={{ marginBottom: '15px' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', display: 'block' }}>{attr.name}</label>
                      <div className={styles.selectWrapper}>
                        <select
                          className={styles.select}
                          value={attributeValues[attr.name] || ''}
                          onChange={(e) => setAttributeValues(prev => ({ ...prev, [attr.name]: e.target.value }))}
                        >
                          <option value="" disabled>Select {attr.name}</option>
                          {options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <ChevronDown size={18} className={styles.chevronIcon} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={styles.formCard}>
              <label className={styles.formLabel}>Product Images (Max 5)</label>
              <div className={styles.imageGrid}>
                {images.map((img, i) => (
                  <div key={i} className={styles.imagePreview}>
                    <img src={URL.createObjectURL(img)} alt="preview" />
                    <button onClick={() => removeImage(i)} className={styles.removeImage}><X size={12} /></button>
                  </div>
                ))}
                {images.length < 5 && (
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
              <label className={styles.formLabel}>Quantity</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  className={styles.input}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.formCard}>
              <label className={styles.formLabel}>Pinpoint Location on Map <span>*</span></label>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Drag the pin or click on the map to set the exact product location. Renters searching nearby (e.g. 2 km, 3 km, 4 km) will easily find your item!
              </p>
              <LocationPickerMap
                initialLat={latitude}
                initialLng={longitude}
                initialAddress={location}
                onLocationSelect={({ lat, lng, address }) => {
                  setLatitude(lat);
                  setLongitude(lng);
                  setHasPinnedLocation(true);
                  if (address) {
                    setLocation(address);
                  }
                }}
              />
            </div>

            <button className={styles.submitBtn} onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Listing'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
