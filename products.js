// Your catalogue. To add a jersey: put its photo in  and copy one entry below.
// "featured: true" shows a jersey in Top picks. "printable: false" hides name and number printing.
// Each id must be unique. Prices are in naira. Remove a size from "sizes" when it is sold out.
const ALL_SIZES = ["S", "M", "L", "XL", "XXL"];

const PRODUCTS = [
  { id: "chelsea-home", name: "Chelsea Home 2021/22", category: "Club", price: 18000, image: "chelsea.jpg", sizes: ALL_SIZES },
  { id: "psg-home", featured: true, name: "PSG Home 2024/25", category: "Club", price: 20000, image: "psg.jpg", sizes: ALL_SIZES },
  { id: "man-united-home", featured: true, name: "Manchester United Home", category: "Club", price: 22000, image: "man-united.jpg", sizes: ALL_SIZES },
  { id: "barcelona-home", featured: true, name: "Barcelona Home 2024/25", category: "Club", price: 20000, image: "barcelona.jpg", sizes: ALL_SIZES },
  { id: "real-madrid-home", featured: true, name: "Real Madrid Home 2024/25", category: "Club", price: 20000, image: "real-madrid.jpg", sizes: ALL_SIZES },
  { id: "argentina-home", name: "Argentina Home", category: "National", price: 20000, image: "argentina.jpg", sizes: ALL_SIZES },
  { id: "argentina-10", name: "Argentina Home, Number 10", category: "National", price: 23000, image: "argentina-10.jpg", printable: false, sizes: ALL_SIZES },
];
