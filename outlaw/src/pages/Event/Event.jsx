import React from 'react';
import EventCards from "./Components/Cards.jsx";
import EventCarousel from "./Components/Carousel.jsx";
import UpcomingPerformances from "./Components/UpcomingPerformances.jsx";
import Banner from "./Components/Banner.jsx";

const Event = () => {
    return (
        <div className={"main_container"}>
            <Banner/>
            <UpcomingPerformances/>
            <EventCards/>
        </div>
    );
};

export default Event;