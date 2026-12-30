// Every clickable part. Format: id|Name|What it does. "# System" starts a group.
// Parts that exist on both sides get "Left"/"Right" added when they are built.
window.PARTS_TEXT = `
# Body panels
bonnet|Bonnet|Hinged steel panel over the engine bay. Its underside is braced to fold in a crash and to soften a pedestrian impact.
frontBumper|Front bumper cover|Flexible plastic skin. The part that actually takes a hit is the steel beam behind it.
grille|Main grille|Feeds air to the intercooler, AC condenser and radiator. On the N Line the real insert has a chequered-flag pattern; it is a plain mesh here.
lipRed|Front skid plate with red highlight|Lower trim that takes kerb scrapes first. The red accent is one of the N Line exterior changes.
fogBezel|Fog lamp surround|Trim that frames the fog lamp and closes off the bumper corner.
fender|Front fender|Bolt-on panel over the front wheel. It carries no structural load, so it is cheap to replace.
arch|Wheel arch trim|Black edge trim that protects the paint from stones thrown up by the tyre.
liner|Wheel arch liner|Plastic tub that keeps water, mud and stones out of the body cavity.
sill|Side sill garnish with red insert|Trim along the bottom of the body between the wheels, with the N Line red highlight.
doorF|Front door skin|Outer steel panel of the front door. A crash bar sits just behind it.
doorR|Rear door skin|Outer steel panel of the rear door.
frameF|Front door window frame|Holds the glass run channel that guides and seals the window.
frameR|Rear door window frame|Holds the rear glass run channel. The blacked-out finish makes the windows look like one band.
handle|Outer door handle|Body-coloured. The front handles work with the smart key, so you can unlock without taking it out.
quarter|Rear quarter panel|Welded outer panel around the rear wheel. Unlike a fender, replacing it means cutting and welding.
fuelLid|Fuel lid|Electrically released flap over the filler neck. Petrol only.
apillar|A-pillar|Frames the windscreen and carries roof load in a rollover. The curtain airbag runs along its inside.
cpillar|C-pillar|Rear roof pillar. Its width is why the rear three-quarter blind spot is large.
roof|Roof panel|Body colour on your car. Only the dual-tone version has a black roof.
sunroof|Sunroof glass|Electric tilt-and-slide panel. It also responds to voice commands.
antenna|Shark fin antenna|Body-coloured. Houses the radio, GPS and connected-car antennas.
cowl|Cowl panel|Covers the wiper linkage and drains rainwater. The cabin air intake is underneath, so keep it clear of leaves.
mirror|Door mirror|Black housing with electric adjust and auto-fold.
mirrorGlass|Door mirror glass|Convex glass gives a wider view, so cars behind are closer than they look.
mirrorTurn|Mirror turn indicator|Repeats the indicator to traffic alongside you.
puddle|Puddle lamp|Lights the ground beside the door when you approach with the key.
tailgate|Tailgate|Fifth door, held open by two gas struts.
spoiler|Tailgate spoiler with side wings|Smooths the airflow leaving the roof. At legal speeds its effect is mostly visual.
garnish|Tailgate garnish|Gloss-black upper tailgate, with a slim strip joining the two tail lamps.
rearBumper|Rear bumper cover|Plastic skin over the rear impact beam. It also carries the parking sensors.
mudflap|Mud flap|Stops the tyre throwing water and stones at the body.
diffuser|Rear diffuser trim|Diffuser-style lower trim around the exhaust tips.
reflector|Rear reflector|Passive reflector. It makes the car visible at night with every lamp off.
plateF|Front number plate|Registration plate mount. Left blank here.
plateR|Rear number plate|Mounted in the bumper, not on the tailgate. Left blank here.
struts|Tailgate gas strut|Pressurised strut that holds the tailgate up. When the tailgate starts sagging, this is what has worn out.

# Glass and lights
windscreen|Windscreen|Laminated glass: it cracks but stays in one piece. It is bonded in and adds stiffness to the body.
glassF|Front door glass|Tempered glass that breaks into small blunt pieces. The driver's side has auto up/down with pinch guard.
glassR|Rear door glass|Tempered glass in the rear door.
quarterGlass|Rear quarter glass|Small fixed window behind the rear door. It eases the rear three-quarter blind spot a little.
rearGlass|Rear windscreen|Tempered glass with defogger lines printed on the inside.
defog|Rear defogger grid|Thin heating lines that clear mist. Clean along the lines, not across them, or you can break one.
wiper|Front wiper|Arm and rubber blade. Heat hardens the rubber, so blades usually need replacing about once a year in India.
rearWiper|Rear wiper|Hatchbacks need one because dirty air curls onto the rear glass.
headLens|Headlamp lens|Polycarbonate cover. It yellows with sun exposure and can usually be polished back.
headBody|Headlamp housing|Sealed body that holds the lamp units and the level adjusters.
projector|LED projector headlamp|The lens focuses the light into a beam with a sharp cut-off. LED projectors are an N8 feature.
drl|LED daytime running lamp|Makes the car easier to see by day. It is not a substitute for headlamps.
turnF|Front turn indicator|Amber direction indicator.
fog|Front projector fog lamp|Low, wide beam that lights the road under fog instead of reflecting off it.
tailOuter|Tail lamp, body side|LED tail, brake and turn functions. The real car has a Z-shaped light signature; this one is simplified.
tailInner|Tail lamp, tailgate side|The section of the tail lamp that moves with the tailgate.
turnR|Rear turn indicator|Amber direction indicator for traffic behind.
reverse|Reversing lamp|White lamp that comes on with R and helps the rear camera at night.
stopLamp|High-mount stop lamp|Third brake lamp. It stays visible to drivers whose view of the lower lamps is blocked.
plateLamp|Number plate lamp|Lights the rear plate at night, as the law requires.

# Structure
floorPan|Floor pan|Main pressed-steel floor of the monocoque. There is no separate chassis: the body is the structure.
tunnel|Centre tunnel|Raised spine that stiffens the floor and makes room for the exhaust.
firewall|Firewall|Separates the engine bay from the cabin and blocks heat, noise and flames.
frontRail|Front side member|Crumples in stages in a frontal crash to absorb energy before it reaches the cabin.
beamF|Front bumper beam|Spreads an impact across both front side members.
beamR|Rear bumper beam|Steel beam behind the rear bumper cover.
radSupport|Radiator support frame|Holds the radiator pack, headlamps and bonnet latch.
strutTower|Strut tower|Reinforced mount that takes the full load of the front strut.
rocker|Rocker structure|Box section under the doors and a main load path in a side impact.
bpillar|B-pillar|Carries the front belt anchor and the rear door hinges, and resists side intrusion.
roofBow|Roof cross member|Joins the two sides of the body above your head.
seatCross|Seat cross member|Stiffens the floor under the front seats against a side impact.
rearRail|Rear side member|Carries the rear suspension mounts and the rear bumper beam.
bootFloor|Boot well|Pressed recess for the spare wheel, below the 311-litre boot.
radCover|Radiator top cover|Black plastic panel across the front of the engine bay. It hides the radiator support and guides air into the radiator.
latch|Bonnet latch|Main catch plus a safety catch, so the bonnet cannot fly up if the first one lets go.
bonnetRod|Bonnet stay|Holds the bonnet open. Seat it properly before you lean in.
undertray|Engine undertray|Shields the engine from water and stones. It has to come off for an oil change.
towHook|Tow hook point|Threaded point behind a bumper cap. The hook is stored with the tools.

# Engine
block|Cylinder block|1.0-litre, 3-cylinder. Bore 71 mm and stroke 84 mm give 998 cc.
head|Cylinder head|Holds 12 valves, two camshafts, the spark plugs and the direct injectors.
valveCover|Valve cover|Seals the top of the engine. Oil weeping around the edge usually means a tired gasket.
engineCover|Engine cover|Plastic noise cover. It pulls off by hand.
oilPan|Oil pan|Holds about 3.6 litres of engine oil. The drain plug is at the bottom.
piston|Piston|Combustion pushes it down, and that push drives the car. In a 3-cylinder, one fires every 240 degrees of crank rotation.
conrod|Connecting rod|Turns the piston's up-and-down motion into crankshaft rotation.
crank|Crankshaft|Turns piston force into rotation. The three throws sit 120 degrees apart.
cam|Camshaft|Opens the valves. It turns once for every two turns of the crankshaft.
valve|Valve set|Lets air in and exhaust out. There are four valves per cylinder.
chain|Timing chain|Keeps crankshaft and camshafts in step. It has no fixed replacement interval like a belt, but dirty oil wears it.
crankPulley|Crankshaft pulley|Drives the accessory belt and damps crankshaft vibration.
flywheel|Dual-mass flywheel|Smooths the uneven pulses of a 3-cylinder before they reach the clutches.
plug|Spark plug|Ignites the mixture. Turbo engines are hard on plugs, so stick to the specified type and interval.
coil|Ignition coil|One per cylinder. A failed coil feels like a sudden shake and a flashing engine light.
injector|Direct injector|Sprays petrol straight into the cylinder. This is the "GDi" in Turbo GDi.
fuelRail|High-pressure fuel rail|Feeds all three direct injectors.
hpPump|High-pressure fuel pump|Driven by a camshaft. It raises fuel pressure far above what the tank pump can make.
turbo|Turbocharger|Exhaust gas spins one wheel, which drives another that packs air into the engine. That is how 998 cc makes 120 PS and 172 Nm. It sits at the back of the engine, near the firewall.
turboWheel|Turbo compressor wheel|Spins at well over 100,000 rpm at full boost, on a film of engine oil.
wastegate|Wastegate actuator|Lets exhaust bypass the turbine so boost stays within limits.
intakeMan|Intake manifold|Splits the incoming air between the three cylinders. It sits at the front of the engine, just behind the radiator.
throttle|Throttle body|Electronic valve that controls airflow. The pedal sends a signal; there is no cable.
oilFilter|Oil filter|Traps grit in the oil. Change it at every oil service.
dipstick|Dipstick|Check it on level ground with the engine off. Keep the oil between the two marks.
oilCap|Oil filler cap|Where fresh oil goes in.
belt|Accessory belt|Ribbed belt that drives the alternator, water pump and AC compressor.
mount|Engine mount|Rubber mount that isolates vibration. More idle shake than usual often points here.
torqueRod|Lower torque rod|Stops the engine rocking back and forth when you accelerate.

# Cooling and AC
radiator|Radiator|Passes engine heat to the air. Never open the system while it is hot.
radFan|Radiator fan|Electric fan for when there is not enough airflow, such as in traffic.
condenser|AC condenser|Releases cabin heat to the outside air. It sits in front, so it also takes the stone hits.
compressor|AC compressor|Pumps refrigerant. It takes engine power, which you can feel at low speed.
expTank|Coolant reservoir|The cream tank on the right. Level should sit between L and F with the engine cold. Regular top-ups mean there is a leak.
waterPump|Water pump|Pushes coolant through the engine and radiator.
thermostat|Thermostat housing|Holds coolant back until the engine is warm, then opens to the radiator.
hoseU|Upper radiator hose|Carries hot coolant from the engine to the radiator.
hoseL|Lower radiator hose|Returns cooled coolant to the engine.
acLines|AC refrigerant lines|Link the compressor, condenser and evaporator.
hvacUnit|HVAC unit|Holds the blower, evaporator, heater core and air doors behind the dashboard.
cabinFilter|Cabin air filter|Behind the glovebox and easy to change yourself. A clogged one weakens the AC airflow.

# Air, fuel and exhaust
airBox|Air filter box|Holds the engine air filter. Dusty roads clog it sooner than the schedule assumes.
airDuct|Air intake duct|Draws cooler air from the front of the car.
intercooler|Intercooler|Cools the turbo's compressed air. Cooler air is denser and resists knock.
icPipeHot|Intercooler pipe, hot side|Takes compressed air from the turbo to the intercooler.
icPipeCold|Intercooler pipe, cold side|Takes cooled air to the throttle body. A split here means a hiss and lost power.
fuelTank|Fuel tank|37 litres, mounted ahead of the rear axle where it is best protected.
fuelPump|In-tank fuel pump|Sends fuel to the engine. The petrol cools it, so avoid running near empty all the time.
fillerNeck|Fuel filler neck|Connects the fuel lid to the tank.
fuelLine|Fuel line|Carries petrol from the tank to the high-pressure pump.
canister|EVAP canister|Charcoal box that stores petrol vapour until the engine can burn it.
catCon|Catalytic converter|Converts carbon monoxide, unburnt fuel and NOx into less harmful gases.
o2|Oxygen sensor|Tells the engine computer whether the mixture is rich or lean.
flexPipe|Exhaust flex pipe|Lets the engine move without cracking the exhaust.
midPipe|Exhaust mid pipe|Runs down the tunnel to the rear silencer.
resonator|Resonator|Cancels certain exhaust frequencies.
muffler|Rear silencer|Tuned differently on the N Line for a sportier note than the standard i20.
tips|Twin exhaust tips|Twin-tip outlet specific to the N Line.
heatShield|Exhaust heat shield|Keeps exhaust heat away from the floor. A tinny rattle underneath is often a loose shield.

# Transmission
dct|7-speed dual-clutch gearbox|Two gearboxes in one case: one shaft for gears 1, 3, 5, 7 and another for 2, 4, 6 and reverse. The next gear is already engaged before each shift.
clutch1|Odd-gear clutch|Drives 1st, 3rd, 5th and 7th. It is a dry clutch, so long creeping in traffic heats it up.
clutch2|Even-gear clutch|Drives 2nd, 4th, 6th and reverse. As it closes the other opens, so drive barely stops.
shaftOdd|Odd-gear input shaft|Solid inner shaft driven by the odd-gear clutch.
shaftEven|Even-gear input shaft|Hollow outer shaft that runs around the odd-gear shaft.
gearset|Gear set|Helical gears that trade speed for pulling force. Drawn as a simplified stack.
diff|Differential|Lets the two front wheels turn at different speeds in a corner.
actuator|Clutch actuator|Electric motors that work the two clutches. There is no clutch pedal.
tcu|Transmission control unit|Decides when to shift from speed, throttle, drive mode and paddle input.
driveshaft|Driveshaft|Carries power from the differential to the front wheel.
cvOuter|Outer CV joint|Lets the driveshaft turn while the wheel steers. Clicking on full lock is the classic sign of wear.
cvInner|Inner CV joint|Slides in and out as the suspension moves.

# Suspension and steering
strut|Front MacPherson strut|Combined damper and upper suspension mount, using gas-type dampers.
spring|Front coil spring|Carries the weight of the front corner.
lca|Lower control arm|Locates the bottom of the front wheel.
ballJoint|Lower ball joint|Lets the knuckle steer and move. Play here is a safety problem, not a comfort one.
knuckle|Steering knuckle|Links the strut, control arm, hub and brake caliper.
arb|Front anti-roll bar|Twists to resist body roll in corners.
arbLink|Stabiliser link|Joins the anti-roll bar to the strut. Usually the first thing to knock on bad roads.
subframe|Front subframe|Carries the control arms, steering rack and torque rod.
rack|Steering rack|Turns steering rotation into side-to-side movement.
tieRod|Tie rod|Pushes and pulls the knuckle. Its length sets the toe alignment.
column|Steering column|Tilt and telescopic, and it collapses in a crash.
mdps|Electric power steering motor|Motor-driven assist: light when parking, firmer at speed.
torsion|Rear torsion beam axle|Coupled torsion beam that links both rear wheels. Compact and tough, but one side affects the other.
rSpring|Rear coil spring|Mounted separately from the damper, which leaves more boot space.
rShock|Rear shock absorber|Gas-type damper that stops the rear bouncing. Oil on the body means it is finished.
trailBush|Trailing arm bush|Large rubber pivot at the front of the rear axle.

# Wheels and brakes
tyre|Tyre|195/55 R16 tubeless. Follow the pressure sticker on the driver's door frame.
rim|Alloy wheel|16-inch diamond-cut alloy. The spoke pattern here is my own simplified design.
wheelCap|Wheel centre cap|Covers the hub nut. Decorative.
nuts|Wheel nuts|Tighten in a star pattern so the wheel sits flat.
tpms|Tyre pressure sensor|Battery-powered sensor on the valve that reports each tyre's pressure.
disc|Front brake disc|Ventilated by an inner gap, because the front brakes do most of the work.
rDisc|Rear brake disc|The N Line has discs at all four wheels.
caliper|Front brake caliper|Red on the N Line. It squeezes the pads onto the disc.
rCaliper|Rear brake caliper|Smaller than the front one because the rear carries less braking load.
pads|Brake pads|Wear item. A steady squeal means they are nearly finished.
hub|Wheel hub and bearing|A hum that rises with speed usually means a worn bearing.
dustShield|Brake dust shield|Keeps stones and water off the disc.
brakeHose|Brake hose|Flexible line that lets the wheel move and steer.
brakeLine|Brake lines|Steel pipes carrying brake fluid from the ABS unit to each wheel.
booster|Brake booster|Uses vacuum to multiply your pedal effort.
masterCyl|Brake master cylinder|Turns pedal force into hydraulic pressure, in two circuits for safety.
brakeRes|Brake fluid reservoir|The level drops slowly as pads wear. A sudden drop means a leak.
absUnit|ABS and ESC unit|Controls pressure at each wheel to prevent lock-up and correct skids. It also handles hill assist.
wheelSpeed|Wheel speed sensor|Feeds the ABS, ESC and speedometer.
spare|Spare wheel|185/65 R15 on a steel rim. It is a different size from the others, so use it only to reach a repair.

# Electrical
battery|12 V battery|The bright green box in your engine bay. Runs the electronics and starts the engine. Indian heat shortens its life.
fuseBox|Engine bay fuse box|Fuses and relays for high-current circuits. The layout is printed under the lid.
ecu|Engine control unit|Controls fuel, spark, boost and throttle many times each second.
alternator|Alternator|Recharges the battery while the engine runs.
starter|Starter motor|Turns the engine over when you press start.
horn|Horn|Two-tone horn behind the front bumper.
wiperMotor|Wiper motor and linkage|One motor sweeps both front blades.
washerTank|Washer fluid tank|Supplies the front and rear washers. Use washer fluid, not tap water, to avoid clogged jets.
bcm|Body control module|Manages lamps, locks, windows and the alarm.
obd|OBD-II port|Diagnostic socket under the dashboard. A cheap scanner here reads fault codes.
smartKey|Smart key antenna|Detects the key so the doors and start button work.
harness|Main wiring harness|Bundled wiring that links every electrical part.
parkSensor|Rear parking sensors|Ultrasonic sensors in the bumper. They can miss thin poles and low kerbs.
camera|Rear view camera|Shows dynamic guidelines that bend with the steering. Wipe it when the picture looks foggy.
crashSensor|Front crash sensor|Detects the sudden stop that triggers the airbags.
speakerF|Front door speaker|Main mid-bass speaker, part of the 7-speaker Bose system.
speakerR|Rear door speaker|Part of the 7-speaker Bose system.
tweeter|Front tweeter|Handles the high frequencies, near the windscreen pillar.
sub|Subwoofer|The seventh speaker, in the boot area.
amp|Audio amplifier|Powers the Bose speakers.
winMotor|Window motor and regulator|Raises and lowers the glass.
lock|Door lock and latch|Locks automatically with speed and unlocks after an impact.
bootLamp|Luggage lamp|Lights the boot when the tailgate opens.

# Dashboard and controls
dash|Dashboard|All black with red accents on the N Line. The top pad is soft-touch on the N8.
dashTrim|Dashboard trim with ambient light|Full-width slats that hide the air vents, with red ambient light in the footwells.
cluster|Digital instrument cluster|Shows speed, rpm, gear, drive mode, tyre pressures and warnings.
screen|10.25-inch touchscreen|Navigation, audio, phone projection and the rear camera.
wheelRim|Steering wheel|Three-spoke wheel wrapped in perforated leatherette with red stitching.
wheelSpokes|Steering wheel spokes|Metal frame that carries the switches and airbag.
swAudio|Audio and phone buttons|Volume, source, voice and call controls on the left spoke.
swCruise|Cruise and cluster buttons|Cruise control and cluster menu on the right spoke.
paddleUp|Paddle shifter, upshift (+)|Right paddle. Pull it for a higher gear.
paddleDown|Paddle shifter, downshift (−)|Left paddle. Pull it for a lower gear, useful for engine braking downhill.
stalkLight|Lights and indicator stalk|On the right in Indian cars. Push it away for high beam.
stalkWiper|Wiper stalk|On the left. Controls the front and rear wipers and washers.
startBtn|Engine start/stop button|Press with your foot on the brake to start.
ventC|Centre AC vents|Aim them above shoulder height. Cold air sinks, so this cools the cabin faster.
ventS|Side AC vent|Also keeps the door glass clear.
hvac|Climate control panel|Automatic AC. Set a temperature and leave it on Auto.
hazard|Hazard lamp switch|For when you are stopped or a danger to others, not for driving in rain.
lampLevel|Headlamp levelling switch|Lowers the beam when the boot is loaded, so you don't dazzle oncoming drivers.
glovebox|Glovebox|Cooled by the AC. The cabin filter is behind it.
selector|Gear selector|P, R, N and D, plus a side gate marked +, S and −. In long stops use N or P to rest the dry clutches.
selectorBoot|Selector surround with P-R-N-D display|The lit letter shows the gear you are in.
driveMode|Drive mode button|Switches between Eco, Normal and Sport. Eco shifts up early and softens the throttle; Sport holds gears longer and sharpens it.
charger|Wireless phone charger|With a cooling pad. A thick phone case slows it down.
usb|Front USB ports and power outlet|For charging and phone connection.
cupF|Cup holders|Two holders in the centre console.
handbrake|Parking brake lever|Mechanical lever that works the rear brakes.
console|Centre console|Houses the selector, storage and wiring.
armrest|Sliding front armrest|Slides forward and has storage underneath.
pedalA|Accelerator pedal|The tall pedal on the right. It has a metal face and an electronic position sensor.
pedalB|Brake pedal|Metal-faced pedal. The wide pedal on the left. Use your right foot for both pedals.
footrest|Driver's footrest|Beside the centre tunnel. It braces your left foot, since there is no clutch pedal.
bonnetRel|Bonnet release|Pull it, then lift the safety catch at the nose of the car.

# Seats and trim
seatBase|Front seat cushion|Chequered-flag pattern upholstery on the real car. The driver's seat adjusts for height.
seatBack|Front seat backrest|Side bolsters hold you in corners. The side airbag deploys from the outer edge.
seatHead|Front headrest|Set the top level with the top of your head. It prevents whiplash.
seatRail|Seat rails|Let the seat slide and lock.
seatPocket|Seat-back pocket|Storage for rear passengers.
bench|Rear seat cushion|Seats three. ISOFIX points sit where the cushion meets the backrest.
benchBack|Rear seat backrest|Folds forward for more boot space.
rearArm|Rear centre armrest|Folds out of the middle of the rear backrest.
benchHead|Rear headrests|Your car has two, for the outer seats. Raise it when someone is sitting there.
isofix|ISOFIX anchor|Steel loop for a child seat. More reliable than fitting one with the seat belt.
doorCardF|Front door trim|Padded armrest, map pocket and controls.
doorCardR|Rear door trim|Armrest, pocket and window switch.
innerHandle|Inner door handle|Dark metal finish.
winSwitch|Driver's window and mirror switches|Controls all four windows, the lock-out and the mirrors.
winSwitch1|Window switch|Controls this door's window.
childLock|Child safety lock|Small switch on the rear door edge that disables the inner handle.
irvm|Inside rear-view mirror|Dims itself in headlight glare and carries the Bluelink buttons.
visor|Sun visor|The passenger side has a vanity mirror.
grab|Grab handle|Folding handle above the door.
mapLamp|Map lamp and sunroof switch|Overhead console with a sunglass holder.
headliner|Roof lining|Trim that hides the curtain airbags and wiring.
floorMat|Floor mat|Lift the driver's mat out now and then and make sure it can't slide under the pedals.
pillarTrim|Pillar and roof side trim|Dark covers over the roof pillars. The curtain airbag pushes past the upper edge, so don't clip anything there.
carpet|Carpet|Damp carpet usually means a blocked AC drain or sunroof drain.
rearVent|Rear AC vents|At the back of the centre console for rear passengers.
rearUsb|Rear USB port|Charging for rear passengers.
parcel|Rear parcel tray|Hides the boot contents and lifts with the tailgate.
bootCarpet|Boot floor|Lift it to reach the spare wheel and tools.
tools|Jack and tool kit|Jack, wheel spanner and tow hook.

# Safety
bagD|Driver airbag|Folded inside the steering wheel hub. It only protects properly with the belt on.
bagP|Passenger airbag|Behind the dashboard. Never put a rear-facing child seat in front of it.
bagSide|Side airbag|In the seat's outer bolster. Seat covers without a side opening can block it.
bagCurtain|Curtain airbag|Drops from the roof edge to protect heads. This makes six airbags in total.
acu|Airbag control unit|Decides within milliseconds which airbags and pretensioners to fire.
beltF|Front seat belt|Three-point belt, height adjustable, with a pretensioner.
beltReel|Belt retractor and pretensioner|Pulls the belt tight at the start of a crash.
buckle|Belt buckle|Contains the switch for the belt reminder.
beltR|Rear seat belt|Every seat has a three-point belt.
doorBeam|Door crash beam|High-strength steel bar that resists side intrusion.
`;
