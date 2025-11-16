import applogo from "./assets/retain_applogo.png";

function Title() {
    return (
        <div className="title-container">
            {/* Left logo + left app name */}
            <img src={applogo} alt="App Logo" className="logo" />
            <h1 className="app-name-left">HackRetain</h1>

            {/* Title in the center (unchanged) */}
            <h1 className="title">Numerical Tool for Retaining Structure Design</h1>
            <h2 className="tagline">Engineering Made Effortless</h2>
            {/* Right logo + right app name */}
            <h1 className="app-name-right">HackRetain</h1>
            <img src={applogo} alt="App Logo" className="logo-right" />
        </div>
    );
}

export default Title;
