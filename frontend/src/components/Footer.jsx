import React from "react";
import { FaGithub, FaTwitter, FaLinkedin } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-footer-bg text-text-primary py-8 mt-auto shadow-inner">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-start">
            <h2 className="text-2xl font-bold mb-4">To-Do App</h2>
            <p className="text-sm text-text-secondary">
              Gérez vos tâches efficacement avec style et simplicité.
            </p>
          </div>
          <div>
            </div>
            <p className="text-sm mt-4 text-text-secondary">
              © {new Date().getFullYear()} MASTER IDIA. Tous droits réservés.
            </p>
          </div>
        </div>
    </footer>
  );
};

export default Footer;
