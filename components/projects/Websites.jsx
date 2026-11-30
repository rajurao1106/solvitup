"use client";
import { FiExternalLink } from "react-icons/fi";

const projects = [
  {
    title: "Mission engineering & payload integration",
    desc: "We design, build, and integrate mission-ready systems tailored for a wide range of orbital destinations.",
    img: "/images/project1.jpg",
    link: "https://yourproject1.com",
  },
  {
    title: "Advanced propulsion & mobility solutions",
    desc: "Our propulsion technologies allow precise maneuvering, handling duration missions from LEO to deep space.",
    img: "/images/project2.jpg",
    link: "https://yourproject2.com",
  },
  {
    title: "Starwatch 2024: a festival under the stars",
    desc: "Our biggest annual stargazing event with 5000+ space lovers for a night of music and discovery.",
    img: "/images/project3.jpg",
    link: "https://yourproject3.com",
  },

];

export default function Websites() {
  return (
    <section className="grid md:grid-cols-2">
      {projects.map((project, i) => (
        <div
          key={i}
          className="relative group h-[400px] overflow-hidden"
        >
          {/* Background Image */}
          <img
            src={project.img}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/50 group-hover:bg-black/70 transition"></div>

          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-6 text-white">
            {/* <h3 className="text-xl md:text-2xl font-semibold mb-3">
              {project.title}
            </h3>

            <p className="text-sm opacity-80 mb-4">
              {project.desc}
            </p> */}

            {/* Link Icon */}
            <a
              href={project.link}
              target="_blank"
              className="opacity-0 group-hover:opacity-100 transition bg-orange-500 p-3 rounded-full hover:scale-110"
            >
              <FiExternalLink size={20} />
            </a>
          </div>
        </div>
      ))}
    </section>
  );
}