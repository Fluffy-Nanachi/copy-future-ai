import React from "react";
import Logo from "../assets/logo.png";

export default function Footer() {
  return (
    <footer className="bg-pink-900 text-white pt-12 pb-10 mt-14">
      <div className="max-w-7xl mx-auto px-6">
        {/* GRID SECTIONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Contact */}
          <div className="text-center sm:text-left">
            <h4 className="font-bold mb-4 text-pink-200 tracking-wide text-lg">
              Contact Us
            </h4>
            <p className="opacity-80">Email: support@hanime.shop</p>
            <p className="opacity-80">Phone: +63 912-345-6789</p>
            <p className="opacity-80">Location: Manila, Philippines</p>
            <p className="opacity-80">Hours: Mon–Sat (9AM–6PM)</p>
          </div>

          {/* Socials */}
          <div className="text-center sm:text-left">
            <h4 className="font-bold mb-4 text-pink-200 tracking-wide text-lg">
              Follow Us
            </h4>
            <ul className="space-y-2 opacity-90">
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Twitter / X
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Instagram
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Facebook
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Tiktok
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="text-center sm:text-left">
            <h4 className="font-bold mb-4 text-pink-200 tracking-wide text-lg">
              Quick Links
            </h4>
            <ul className="space-y-2 opacity-90">
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Shop
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  New Arrivals
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Categories
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Pre-Orders
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="text-center sm:text-left">
            <h4 className="font-bold mb-4 text-pink-200 tracking-wide text-lg">
              Support
            </h4>
            <ul className="space-y-2 opacity-90">
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  FAQ
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Order Tracking
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Shipping Policy
                </a>
              </li>
              <li>
                <a className="hover:text-pink-300 transition" href="#">
                  Returns & Refunds
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* LOGO & COPYRIGHT */}
        <div className="text-center mt-10">
          <img
            src={Logo}
            alt="logo"
            className="w-24 sm:w-28 mx-auto drop-shadow-lg"
          />
          <p className="font-bold text-white text-2xl sm:text-3xl tracking-wide mt-2">
            HANIME
          </p>
          <p className="text-pink-200 text-xs sm:text-sm mt-1 opacity-70">
            © 2025 HANIME Shop — All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
