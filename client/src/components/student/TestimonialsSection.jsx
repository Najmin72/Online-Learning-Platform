import React from "react";
import { assets } from "../../assets/assets";

const TestimonialsSection = () => {
  // Sample testimonials data
  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Software Developer',
      image: assets.profile_img_1,
      rating: 5,
      feedback: 'This platform has completely transformed my learning experience. The courses are well-structured and the instructors are amazing!',
    },
    {
      name: 'Michael Chen',
      role: 'Data Scientist',
      image: assets.profile_img_2,
      rating: 5,
      feedback: 'I\'ve learned so much from these courses. The practical approach and real-world projects helped me land my dream job!',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Web Developer',
      image: assets.profile_img_3,
      rating: 5,
      feedback: 'Excellent platform with high-quality content. The learning experience is smooth and the community support is incredible.',
    },
  ];

  return (
    <div className="pb-14 px-8 md:px-0">
      <h2 className="text-3xl font-medium text-gray-800">Testimonials</h2>
      <p className="md:text-base text-gray-500 mt-3">
        Hear from our learners as they share their journeys of transformation,
        success, and how our <br /> platform has made a difference in their
        lives
      </p>
      <div className="grid [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))] gap-8 mt-14">
        {testimonials.map((testimonial, index) => (
          <div
            key={index}
            className="text-sm text-left border border-gray-500/30 pb-6 rounded-lg bg-white shadow-[0px_4px_15px_0px] shadow-black/5 overflow-hidden"
          >
            <div className="flex items-center gap-4 px-5 py-4 bg-gray-500/10">
              <img
                className="h-12 w-12 rounded-full"
                src={testimonial.image}
                alt={testimonial.name}
              />
              <div>
                <h1 className="text-gray-800 font-medium text-lg">
                  {testimonial.name}
                </h1>
                <p className="text-gray-800/80">{testimonial.role}</p>
              </div>
              
            </div>
            <div className="p-5 pb-7">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                      <img
                        className="h-5"
                        key={i}
                        src={
                          i < Math.floor(testimonial.rating)
                            ? assets.star
                            : assets.star_blank
                        }
                        alt="star"
                      />
                    ))}
                </div>
                <p className="text-gray-500 mt-5">{testimonial.feedback}</p>
              </div>
              <a className="text-blue-500 underline px-5" href="#">Read more</a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestimonialsSection;
