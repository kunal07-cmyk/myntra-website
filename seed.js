const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith('#')) continue;
    const separator = entry.indexOf('=');
    if (separator < 1) continue;
    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error('MONGODB_URI is required. Configure it in .env or your hosting environment.');

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: String,
  price: { type: Number, required: true },
  originalPrice: Number,
  discount: Number,
  category: { type: String, required: true },
  image: String,
  description: String,
  sizes: [String],
  colors: [String],
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true }
});

const Product = mongoose.model('Product', productSchema);

// Sample Products Data
const sampleProducts = [
  {
    name: "Slim Fit Cotton Shirt",
    brand: "H&M",
    price: 799,
    originalPrice: 1499,
    discount: 47,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/11610270/2020/3/9/c4db88f4-7c5a-4e2e-b3e6-4e1c5e8ef9741583747197264-HM-Men-Shirts-3451583747195634-1.jpg",
    description: "A classic slim fit cotton shirt perfect for formal occasions.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Blue", "White", "Black"],
    rating: 4.2,
    reviews: 1523,
    inStock: true
  },
  {
    name: "Floral Print Maxi Dress",
    brand: "Zara",
    price: 1299,
    originalPrice: 2499,
    discount: 48,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/16388716/2021/12/8/e5e5e5e5-5e5e-5e5e-5e5e-5e5e5e5e5e5e1638956789123-Zara-Women-Dresses-1234567890123-1.jpg",
    description: "Beautiful floral print maxi dress for summer occasions.",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Floral Blue", "Floral Pink", "Floral Green"],
    rating: 4.5,
    reviews: 2341,
    inStock: true
  },
  {
    name: "Graphic Print T-Shirt",
    brand: "Roadster",
    price: 399,
    originalPrice: 799,
    discount: 50,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/2060340/2017/9/14/11505387708574-Roadster-Men-Red-Printed-Round-Neck-T-shirt-7891505387708344-1.jpg",
    description: "Trendy graphic print t-shirt for casual wear.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Red", "Black", "Navy Blue"],
    rating: 4.0,
    reviews: 856,
    inStock: true
  },
  {
    name: "Denim Skinny Jeans",
    brand: "Levis",
    price: 2199,
    originalPrice: 3499,
    discount: 37,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/15051748/2021/8/12/a1234567-1234-1234-1234-1234567890ab1628763456789-Levis-Women-Jeans-1234567890123-1.jpg",
    description: "Classic skinny fit denim jeans with stretch.",
    sizes: ["26", "28", "30", "32", "34"],
    colors: ["Dark Blue", "Light Blue", "Black"],
    rating: 4.3,
    reviews: 3421,
    inStock: true
  },
  {
    name: "Kids Cartoon Hoodie",
    brand: "H&M Kids",
    price: 699,
    originalPrice: 1299,
    discount: 46,
    category: "Kids",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/16234567/2021/11/25/abcdef12-3456-7890-abcd-ef1234567890-1637823456789-HM-Kids-Sweatshirts-1234567890-1.jpg",
    description: "Cute cartoon print hoodie for kids.",
    sizes: ["2-3Y", "3-4Y", "5-6Y", "7-8Y"],
    colors: ["Grey", "Red", "Navy"],
    rating: 4.6,
    reviews: 542,
    inStock: true
  },
  {
    name: "Running Shoes",
    brand: "Nike",
    price: 3499,
    originalPrice: 5999,
    discount: 42,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/12345678/2021/9/14/fedcba98-7654-3210-fedc-ba9876543210-1631598456789-Nike-Men-Shoes-1234567890-1.jpg",
    description: "Lightweight running shoes with superior cushioning.",
    sizes: ["7", "8", "9", "10", "11"],
    colors: ["Black", "White", "Grey"],
    rating: 4.7,
    reviews: 4523,
    inStock: true
  },
  {
    name: "Ethnic Kurti Set",
    brand: "Biba",
    price: 1599,
    originalPrice: 2999,
    discount: 47,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/23456789/2022/1/15/12345678-abcd-efgh-ijkl-mnop12345678-1642234567890-Biba-Women-Kurtas-1234567890-1.jpg",
    description: "Traditional ethnic kurti with beautiful embroidery.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Pink", "Blue", "Green", "Yellow"],
    rating: 4.4,
    reviews: 1876,
    inStock: true
  },
  {
    name: "Formal Blazer",
    brand: "Van Heusen",
    price: 3999,
    originalPrice: 7999,
    discount: 50,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/34567890/2021/10/20/abcdefgh-1234-5678-90ab-cdef12345678-1634723456789-Van-Heusen-Men-Blazers-1234567890-1.jpg",
    description: "Premium formal blazer for business meetings.",
    sizes: ["38", "40", "42", "44"],
    colors: ["Navy Blue", "Black", "Charcoal"],
    rating: 4.5,
    reviews: 2134,
    inStock: true
  },
  {
    name: "Summer Shorts",
    brand: "Zara",
    price: 899,
    originalPrice: 1799,
    discount: 50,
    category: "Kids",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/45678901/2022/3/10/zyxwvu98-7654-3210-zyxw-vu9876543210-1646912345678-Zara-Kids-Shorts-1234567890-1.jpg",
    description: "Comfortable cotton shorts for kids.",
    sizes: ["2-3Y", "3-4Y", "5-6Y", "7-8Y", "9-10Y"],
    colors: ["Khaki", "Navy", "Grey"],
    rating: 4.1,
    reviews: 643,
    inStock: true
  },
  {
    name: "Party Wear Heels",
    brand: "Steve Madden",
    price: 2799,
    originalPrice: 4999,
    discount: 44,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/56789012/2021/12/5/qwerty12-3456-7890-qwer-ty1234567890-1638698456789-Steve-Madden-Women-Heels-1234567890-1.jpg",
    description: "Elegant party wear heels with comfortable cushioning.",
    sizes: ["5", "6", "7", "8", "9"],
    colors: ["Black", "Nude", "Red"],
    rating: 4.3,
    reviews: 1234,
    inStock: true
  },
  {
    name: "Casual Sneakers",
    brand: "Puma",
    price: 2499,
    originalPrice: 4499,
    discount: 44,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/67890123/2022/2/8/asdfgh12-3456-7890-asdf-gh1234567890-1644312345678-Puma-Men-Casual-Shoes-1234567890-1.jpg",
    description: "Stylish casual sneakers for everyday wear.",
    sizes: ["7", "8", "9", "10", "11"],
    colors: ["White", "Black", "Blue"],
    rating: 4.4,
    reviews: 3456,
    inStock: true
  },
  {
    name: "Cotton Palazzo Pants",
    brand: "W",
    price: 799,
    originalPrice: 1599,
    discount: 50,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/78901234/2021/11/18/poiuyt12-3456-7890-poiu-yt1234567890-1637234567890-W-Women-Palazzos-1234567890-1.jpg",
    description: "Comfortable cotton palazzo pants for casual wear.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "White", "Navy", "Maroon"],
    rating: 4.2,
    reviews: 987,
    inStock: true
  },
  {
    name: "Casual Chinos",
    brand: "Allen Solly",
    price: 1499,
    originalPrice: 2999,
    discount: 50,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/11234567/2021/8/15/abcdefgh-1234-5678-90ab-cdef12345678-1629012345678-Allen-Solly-Men-Trousers-1234567890-1.jpg",
    description: "Premium casual chinos for smart casual look.",
    sizes: ["30", "32", "34", "36", "38"],
    colors: ["Beige", "Navy", "Black", "Grey"],
    rating: 4.3,
    reviews: 2156,
    inStock: true
  },
  {
    name: "Designer Saree",
    brand: "Fabindia",
    price: 2999,
    originalPrice: 5999,
    discount: 50,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/22345678/2022/2/20/mnopqrst-1234-5678-90ab-cdef12345678-1645356789012-Fabindia-Women-Sarees-1234567890-1.jpg",
    description: "Elegant designer saree for special occasions.",
    sizes: ["Free Size"],
    colors: ["Red", "Blue", "Green", "Gold"],
    rating: 4.6,
    reviews: 1543,
    inStock: true
  },
  {
    name: "Leather Jacket",
    brand: "Mufti",
    price: 4999,
    originalPrice: 9999,
    discount: 50,
    category: "Men",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/33456789/2021/12/10/uvwxyz12-3456-7890-uvwx-yz1234567890-1639123456789-Mufti-Men-Jackets-1234567890-1.jpg",
    description: "Premium leather jacket for winter.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Brown"],
    rating: 4.7,
    reviews: 876,
    inStock: true
  },
  {
    name: "Casual Jumpsuit",
    brand: "Forever 21",
    price: 1799,
    originalPrice: 3599,
    discount: 50,
    category: "Women",
    image: "https://assets.myntassets.com/h_720,q_90,w_540/v1/assets/images/44567890/2022/3/15/klmnopqr-1234-5678-90ab-cdef12345678-1647345678901-Forever21-Women-Jumpsuit-1234567890-1.jpg",
    description: "Trendy casual jumpsuit for everyday wear.",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Black", "Olive", "Mustard"],
    rating: 4.4,
    reviews: 1234,
    inStock: true
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully added ${sampleProducts.length} products to database`);

    mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

// Run seed
seedDatabase();