import { useEffect } from "react";

import "./App.css";
import FeaturedGallery from "./components/FeaturedGallery";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Navbar from "./components/Navbar";

function App() {
  return (
    <div className="h-lvh">
      <div className="fixed top-0 z-50 w-screen opacity-70 ">
        <Navbar />
      </div>
      <Home />
      <FeaturedGallery />
      <Footer />
    </div>
  );
}

export default App;
