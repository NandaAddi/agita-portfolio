import Breakline from "@/common/components/elements/Breakline";
import Introduction from "./Introduction";
import SkillList from "./SkillList";
import FeaturedProjects from "./FeaturedProjects";
import FeaturedAchievements from "./FeaturedAchievements";

const Home = () => {
  return (
    <>
      <Introduction />
      <Breakline className="my-16" />
      <SkillList />
      <Breakline className="my-16" />
      <FeaturedProjects />
      <Breakline className="my-16" />
      <FeaturedAchievements />
    </>
  );
};

export default Home;
