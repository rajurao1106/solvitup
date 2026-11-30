import React from 'react'
import Services from '@/components/homepage/Services'
import CTA from '@/components/homepage/CTA'
import Navbar from '@/components/layout/Navbar'

export default function page() {
  return (
    <div>
        <Navbar/>
      <Services/>
      <CTA/>
    </div>
  )
}
