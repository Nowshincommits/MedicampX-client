import Banner from "./Banner/Banner";
import Feedbacks from "./Feedbacks/Feedbacks";
import PopularCamps from "./PopularCamps/PopularCamps";

const Home = () => {
    return (
        <div>
            <Banner></Banner>
            <PopularCamps></PopularCamps>
            <Feedbacks></Feedbacks>
        </div>
    );
};

export default Home;