import React from 'react'
import Projects from './Projects'
import Navbar from '@/layout/Navbar'
import Footer from '@/layout/Footer'
import CTA from '../home/CTA'
import Websites from './Websites'

export default function page() {
  return (
    <div>
        <Navbar/>
      <Projects/>
      <Websites/>
      <CTA/>
      <Footer/>
    </div>
  )
}
