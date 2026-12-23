Z-05   /   AURELIA CITY
An interactive, autonomous 3D ride

START
Extract the whole ZIP and open index.html in Chrome or Edge. Keep the
speech folder and all scripts next to the page. Use landscape orientation
and graphics acceleration. No server, account or install is required.

FIRST RIDE
Pick Mini Market for a trip through Fountain Plaza and over the canal.
The camera moves in as Evan gives a voice command. After the reply,
Z-05 lifts its doors, waits for him to board and closes the cabin.
Watch the route on the lower right. The yellow line is the remaining
journey. Each trip includes two signal stops. As Z-05 enters a parking
bay, the camera shows the building and follows Evan into its lobby.

1   Home          Cedar Lane
2   Office        Axis Boulevard
3   Mini Market   Canal Street
4   Mall          Gallery Avenue
5   City Tour     Scenic outer ring and central fountain, returning
                  to the starting building

AT YOUR DESTINATION
Wait Here keeps the car parked. Select another trip to bring Evan back.
Return Home sends Z-05 home empty while Evan stays at the building.
Pick Me Up sends it back to his location. After pickup, choose where to go.
The service buttons appear when available. Wait until a trip ends before
choosing another destination.

CONTROLS
Drag to orbit, scroll or pinch to zoom. Press C to switch between automatic,
front and overhead views. Use Space to pause, M for sound, and the expand
button for full screen. Press Esc to leave full screen. Automatic framing
returns on arrival. If scenery blocks a manual view, zoom in or press C.

SOUND
The simulator selects an English system voice when available. Local
meSpeak synthesis provides a fallback. Available voices vary by browser.
Dialogue is captioned. The owner's mouth uses timed animation. Motor,
indicator, door and arrival sounds are synthesized with Web Audio.

DESIGN
Z-05 was reconstructed from the supplied turntable recording. The passenger,
two-seat cabin and city are stylized interpretations. Routes use smooth
curves, scripted traffic signals and a designated parking bay at each
destination. The simulation covers the street, parking and lobby entry.
It does not simulate activity inside the buildings or real autonomous
driving software.

COMPONENTS
city.js     Streets, route construction, scenery, lights and buildings
robot.js    Z-05, passenger, pedestrians and background cars
ride.js     Motion, camera, audio and interface
three.min.js  Three.js runtime, see LICENSE-three.txt
speech/engine.js  meSpeak 2.0.2, based on speak.js and eSpeak, GPL.
The included source combines the upstream engine, browser wrapper,
configuration and US English voice data. Attribution, upstream metadata
and GPL texts are included in the speech folder.

TRAFFIC AND INDICATORS
Twelve cars circulate on the outer ring and eight use the district
streets. Four additional cars are parked. Moving vehicles follow
scripted lanes and may queue while an intersection clears.
L and R refer to the vehicle's left and right, even from a front camera.
Indicators follow the planned maneuver instead of every bend in a lane.
At a roundabout, the first exit uses a left indicator, a through route
has no entry indicator and a later exit uses right on approach. Z-05
signals left before leaving the roundabout.
