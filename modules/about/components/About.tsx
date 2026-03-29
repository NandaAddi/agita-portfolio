import Breakline from "@/common/components/elements/Breakline";

import Story from "./Story";
import CareerList from "./CareerList";
import EducationList from "./EducationList";
import Skills from "./Skills";

const About = () => {
  return (
    <>
      <Story />
      <Breakline className="my-8" />
      <Skills />
      <Breakline className="my-8" />
      <CareerList />
      <Breakline className="my-8" />
      <EducationList />
    </>
  );
};

export default About;
