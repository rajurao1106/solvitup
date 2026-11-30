"use client";

export default function Projects() {
  return (
    <section className="relative w-full h-[500px] bg-black flex items-center justify-center overflow-hidden">
      
      {/* Background dotted sphere effect */}
      <div className="absolute bottom-[-150px] left-1/2 -translate-x-1/2 w-[700px] h-[350px] 
      bg-[radial-gradient(circle,_#ff5a1f_2px,_transparent_2px)] 
      bg-[size:18px_18px] opacity-70 rounded-full blur-[1px]"></div>

      {/* Content */}
      <div className="relative z-10 text-center">
        <span className="text-xs bg-gray-700 text-white px-3 py-1 rounded">
          Portfolio
        </span>

        <h1 className="mt-6 text-4xl md:text-6xl font-light text-white leading-tight">
          Our most exciting <br /> projects.
        </h1>
      </div>
    </section>
  );
}