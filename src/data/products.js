const products = [
  {
    id: 1,
    name: "Logitech M331 Wireless Mouse",
    slug: "logitech-m331-wireless-mouse",
    category: "Computer Accessories",
    categorySlug: "computer-accessories",
    brand: "Logitech",

    price: 899,
    oldPrice: 1299,
    rating: 4.5,
    reviews: 412,

    stock: true,
    featured: true,

    image:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "A silent and comfortable wireless mouse for students and office users.",

    description:
      "The Logitech M331 is designed for quiet clicking and comfortable everyday use. It is suitable for students, programmers and office users who need a dependable wireless mouse.",

    specifications: {
      Connectivity: "2.4 GHz Wireless",
      Sensor: "Optical",
      Battery: "Up to 24 months",
      Weight: "91 grams",
      Compatibility: "Windows, macOS and Linux",
    },

    pros: [
      "Quiet clicking",
      "Comfortable design",
      "Long battery life",
      "Easy wireless connection",
    ],

    cons: [
      "No Bluetooth",
      "Not designed for professional gaming",
    ],

    bestFor: [
      "Students",
      "Office users",
      "Programmers",
      "Everyday computer use",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=Logitech+M331+Wireless+Mouse",

    flipkartLink:
      "https://www.flipkart.com/search?q=Logitech%20M331%20Wireless%20Mouse",
  },

  {
    id: 2,
    name: "Redragon K617 Mechanical Keyboard",
    slug: "redragon-k617-mechanical-keyboard",
    category: "Computer Accessories",
    categorySlug: "computer-accessories",
    brand: "Redragon",

    price: 2499,
    oldPrice: 3199,
    rating: 4.6,
    reviews: 286,

    stock: true,
    featured: true,

    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "A compact mechanical keyboard for gaming, coding and daily work.",

    description:
      "This compact mechanical keyboard offers responsive keys and a space-saving layout. It is useful for gaming, coding and desk setups with limited space.",

    specifications: {
      KeyboardType: "Mechanical",
      Layout: "60 Percent",
      Connectivity: "USB Wired",
      Backlight: "RGB",
      Compatibility: "Windows and macOS",
    },

    pros: [
      "Compact design",
      "Responsive mechanical keys",
      "RGB lighting",
      "Good for gaming",
    ],

    cons: [
      "No number pad",
      "Wired connection only",
    ],

    bestFor: [
      "Gamers",
      "Programmers",
      "Students",
      "Small desk setups",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=Redragon+K617+Mechanical+Keyboard",

    flipkartLink:
      "https://www.flipkart.com/search?q=Redragon%20K617%20Mechanical%20Keyboard",
  },

  {
    id: 3,
    name: "boAt Rockerz 450 Headphones",
    slug: "boat-rockerz-450-headphones",
    category: "Electronics",
    categorySlug: "electronics",
    brand: "boAt",

    price: 1299,
    oldPrice: 1999,
    rating: 4.3,
    reviews: 790,

    stock: true,
    featured: true,

    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "Wireless headphones for music, online classes and travelling.",

    description:
      "The boAt Rockerz 450 provides wireless audio and comfortable ear cushions. It is suitable for music, online classes, calls and casual entertainment.",

    specifications: {
      Connectivity: "Bluetooth",
      Battery: "Up to 15 hours",
      Charging: "USB",
      Microphone: "Built-in",
      Design: "On-ear",
    },

    pros: [
      "Wireless connectivity",
      "Comfortable ear cushions",
      "Built-in microphone",
      "Good battery backup",
    ],

    cons: [
      "Needs regular charging",
      "May feel tight during long use",
    ],

    bestFor: [
      "Online classes",
      "Music listening",
      "Voice calls",
      "Travelling",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=boAt+Rockerz+450+Headphones",

    flipkartLink:
      "https://www.flipkart.com/search?q=boAt%20Rockerz%20450%20Headphones",
  },

  {
    id: 4,
    name: "SanDisk 128GB Pen Drive",
    slug: "sandisk-128gb-pen-drive",
    category: "Computer Accessories",
    categorySlug: "computer-accessories",
    brand: "SanDisk",

    price: 699,
    oldPrice: 999,
    rating: 4.4,
    reviews: 634,

    stock: true,
    featured: false,

    image:
      "https://images.unsplash.com/photo-1628557044797-f21a177c37ec?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "Portable storage for documents, photos, videos and college files.",

    description:
      "This 128GB pen drive provides portable storage for students and professionals. It can be used for transferring documents, videos, presentations and project files.",

    specifications: {
      Storage: "128GB",
      Interface: "USB",
      Compatibility: "Windows, macOS and Linux",
      Type: "Portable flash storage",
      Warranty: "Manufacturer warranty",
    },

    pros: [
      "Large storage capacity",
      "Portable",
      "Simple file transfer",
      "Useful for students",
    ],

    cons: [
      "Transfer speed depends on device",
      "Small size can be misplaced",
    ],

    bestFor: [
      "College students",
      "Office users",
      "File backup",
      "Document transfer",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=SanDisk+128GB+Pen+Drive",

    flipkartLink:
      "https://www.flipkart.com/search?q=SanDisk%20128GB%20Pen%20Drive",
  },

  {
    id: 5,
    name: "Educational Building Blocks",
    slug: "educational-building-blocks",
    category: "Kids Learning Products",
    categorySlug: "kids-learning-products",
    brand: "Learn and Play",

    price: 699,
    oldPrice: 999,
    rating: 4.4,
    reviews: 178,

    stock: true,
    featured: true,

    image:
      "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "Creative blocks that help children improve imagination and thinking.",

    description:
      "Educational building blocks encourage children to create different structures. They may support creativity, coordination and basic problem-solving skills.",

    specifications: {
      RecommendedAge: "5 years and above",
      Material: "Child-safe plastic",
      Pieces: "100 pieces",
      LearningFocus: "Creativity and coordination",
      Supervision: "Adult supervision recommended",
    },

    pros: [
      "Encourages creativity",
      "Reusable activity",
      "Improves coordination",
      "Fun learning experience",
    ],

    cons: [
      "Small pieces require supervision",
      "Not suitable for very young children",
    ],

    bestFor: [
      "Children aged 5 years and above",
      "Creative learning",
      "Indoor activities",
      "Problem-solving practice",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=Educational+Building+Blocks+for+Kids",

    flipkartLink:
      "https://www.flipkart.com/search?q=Educational%20Building%20Blocks%20for%20Kids",
  },

  {
    id: 6,
    name: "Portable Laptop Stand",
    slug: "portable-laptop-stand",
    category: "Home and Office",
    categorySlug: "home-office",
    brand: "Portronics",

    price: 849,
    oldPrice: 1299,
    rating: 4.2,
    reviews: 221,

    stock: true,
    featured: false,

    image:
      "https://images.unsplash.com/photo-1616627451515-cbc80e5ece35?auto=format&fit=crop&w=900&q=80",

    shortDescription:
      "An adjustable laptop stand for a cleaner and more comfortable workspace.",

    description:
      "This portable laptop stand raises the laptop screen and helps create a more organized desk setup. It can be folded and carried easily.",

    specifications: {
      Material: "Aluminium alloy",
      Adjustable: "Yes",
      Foldable: "Yes",
      Compatibility: "Most laptops",
      Use: "Study and office work",
    },

    pros: [
      "Portable and foldable",
      "Adjustable height",
      "Helps organize the desk",
      "Suitable for many laptop sizes",
    ],

    cons: [
      "External keyboard may be more comfortable",
      "Stability varies by surface",
    ],

    bestFor: [
      "Students",
      "Work-from-home users",
      "Programmers",
      "Office desk setups",
    ],

    amazonLink:
      "https://www.amazon.in/s?k=Portronics+Portable+Laptop+Stand",

    flipkartLink:
      "https://www.flipkart.com/search?q=Portronics%20Portable%20Laptop%20Stand",
  },
];

export default products;