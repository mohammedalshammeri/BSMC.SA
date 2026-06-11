const fs = require('fs');
const path = 'e:/BSMC.SA/bsmc-website/src/components/sections/home/HeroSection.tsx';
let data = fs.readFileSync(path, 'utf8');

data = data.replace(
  /\/\/ 2\. The Rocket\/Explosion Z-Axis Scroll Timeline[\s\S]*?\}, 3\.5\);/g,
  `// 2. Smooth Cinematic Z-Axis Scroll Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=3000',
          pin: true,
          scrub: 1.5,
          anticipatePin: 1,
        }
      });

      tl.to(scrollIndicatorRef.current, { opacity: 0, duration: 0.2 }, 0);

      tl.to(textContainerRef.current, {
        scale: 40,
        opacity: 0,
        duration: 3,
        ease: 'power2.inOut',
      }, 0);

      tl.to(ringRef.current, {
        scale: 80,
        opacity: 0,
        duration: 3,
        ease: 'power2.inOut',
      }, 0);

      tl.to(flashRef.current, {
        opacity: 1,
        duration: 0.5,
        ease: 'power1.inOut'
      }, 2.5);
      
      tl.to(containerRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: 'power1.inOut'
      }, 3.0);`
);

fs.writeFileSync(path, data, 'utf-8');
