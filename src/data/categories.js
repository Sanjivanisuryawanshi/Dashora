export const categories = [
  { id: 'fruits', name: 'Fruits', image: 'photo-1610832958506-aa56368176cf', tone: 'peach' },
  { id: 'vegetables', name: 'Vegetables', image: 'photo-1540420773420-3366772f4999', tone: 'green' },
  { id: 'dairy', name: 'Dairy & Eggs', image: 'photo-1628088062854-d1870b4553da', tone: 'blue' },
  { id: 'snacks', name: 'Snacks', image: 'photo-1566478989037-eec170784d0b', tone: 'yellow' },
  { id: 'beverages', name: 'Beverages', image: 'photo-1544145945-f90425340c7e', tone: 'pink' },
  { id: 'bakery', name: 'Bakery', image: 'photo-1509440159596-0249088772ff', tone: 'cream' },
  { id: 'personal-care', name: 'Personal care', image: 'photo-1608248543803-ba4f8c70ae0b', tone: 'lavender' },
  { id: 'household', name: 'Household', image: 'photo-1583947215259-38e31be8751f', tone: 'mint' },
]

export const imageUrl = (image, width = 640) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=85`
