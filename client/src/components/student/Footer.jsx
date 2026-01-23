import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../../assets/assets'

const Footer = () => {
  return (
    <footer className='bg-gray-900 text-gray-400 w-full mt-auto'>
      <div className='max-w-7xl mx-auto px-6 py-8'>
        <div className='flex flex-col md:flex-row items-center justify-between gap-4'>
          {/* Brand */}
          <div className='flex items-center gap-2'>
            <img 
              src={assets.logo} 
              alt="EduLearn Logo" 
              className='w-8 h-8 object-contain'
            />
            <span className='text-white font-semibold'>EduLearn</span>
          </div>

          {/* Links */}
          <div className='flex flex-wrap items-center justify-center gap-6 text-sm'>
            <Link to="/" className='hover:text-white transition-colors'>
              Home
            </Link>
            <Link to="/course-list" className='hover:text-white transition-colors'>
              Courses
            </Link>
            <Link to="/contact" className='hover:text-white transition-colors'>
              Contact
            </Link>
            <Link to="/privacy-policy" className='hover:text-white transition-colors'>
              Privacy
            </Link>
            <Link to="/terms" className='hover:text-white transition-colors'>
              Terms
            </Link>
          </div>

          {/* Copyright */}
          <p className='text-sm text-gray-500'>
            © {new Date().getFullYear()} EduLearn
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
