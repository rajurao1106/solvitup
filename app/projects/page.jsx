import React from 'react'
import Projects from '@/components/projects/Projects'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import CTA from '@/components/homepage/CTA'
import Websites from '@/components/projects/Websites'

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
