const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = 640;
canvas.height = 480;
const skyImg = new Image();
skyImg.src = `clouds4.png`;
const img = new Image();
const hillImg = new Image();
hillImg.src = `collines.png`;
ctx.imageSmoothingEnabled = false;
img.src = `black-car.png`;
img.onload = function () {
    requestAnimationFrame(gameLoop);
};
const roadCanvas = {
    zFar: 6600,
    zNear: 180,
    horizon: 185, // Where the road and sky  kisses each other
    depth: 290, // from eyeball to the location on the fake world depth
    height: 165, // Controls how quickly the road approaches bottom of the screen
    roadHalfWidth: 400, // Half width of the road in world's unit
    roadPosition: 0, // This intilizates the start position of road to make them move later
    roadSpeed: 200, // this shows the moving speed of road runs road moves actually car doesn't this is true in real life that's why on jumping you fall cuz the road moved and blahhhhhhh.
    segmentLength: 40,
    roadSections: createRoadSections(),
};
const camera = {
    position: roadCanvas.zNear,
    areaAhead: roadCanvas.zFar - roadCanvas.zNear,
    x: 0,
    angle: 0,
};
// This gets the length of last section
roadCanvas.trackLength =
    roadCanvas.roadSections[roadCanvas.roadSections.length - 1].start +
    roadCanvas.roadSections[roadCanvas.roadSections.length - 1].length;
// ============== ENDS ==============
// ========== This function creates road sections with curves ============
function createRoadSections() {
    const sections = [];
    let distance = 0;
    let currentX = 0;
    let direction = Math.random() < 0.5 ? -1 : 1;
    function addSection(length, shift) {
        sections.push({
            start: distance,
            length: length,
            startX: currentX,
            shift: shift,
        });

        currentX += shift;
        distance += length;
    }
    for (let i = 0; i < 8; i++) {
        // Making straight road before next curve
        const straightLength = 1000 + Math.random() * 800;
        addSection(straightLength, 0);
        // Longer curves
        const curveLength = 2600 + Math.random() * 1400;
        const curveShift = direction * (250 + Math.random() * 180);
        addSection(curveLength, curveShift);
        //changing direction for the next curve : )
        direction *= -1;
    }
    // This calculates the final road length so we can restart
    const returnLength = Math.max(3000, Math.abs(currentX) * 8);
    addSection(returnLength, -currentX);

    return sections;
}
// ============= Ends =================

function roadCurve(distance) {
    // This formula feels so complex but it is not looks like this and have to do this cuz of javascript it can give negative remainder so have to make sure it is positive
    distance =
        ((distance % roadCanvas.trackLength) + roadCanvas.trackLength) %
        roadCanvas.trackLength;
    for (const section of roadCanvas.roadSections) {
        const sectionEnd = section.start + section.length;
        if (distance >= section.start && distance <= sectionEnd) {
            const progress = (distance - section.start) / section.length;
            const smooth = progress * progress * (3 - 2 * progress);
            return section.startX + section.shift * smooth;
        }
    }
    return 0;
}
function projectRoadPoint(worldX, z) {
    const distance = roadCanvas.roadPosition + (roadCanvas.zFar - z);
    const roadCenter = roadCurve(distance);
    return projectPoint(worldX + roadCenter - camera.x, z);
}
// Some Car properties

const car = {
    x: canvas.width / 2,
    y: canvas.height,
    worldX: 0, // Position in it's pseudo 3d world x coordinate
    speed: 0, // current car speed (road actually iykyk)
    wheelBase: 500, // Distance between front whell and neighbours wheel lol(ofc you know which wheel).
    frameX: 64, // current car sprite frame default
    maxSpeed: 2000, // Highest you can rizz with you driving
    acceleration: 400, // The rate of rizzing on per unit time(sometimes I dream of saving this world saving everyone with bare hands -- mr robot lmao)
    angle: 0, // Car angle
    velocityX: 0, // I like physics in reels not in real
    velocityY: 0, // again physics
    steeringAngle: 0, // The angle at which trying to rizz the road by your car
    maxSteeringAngle: 0.5, // max angel at which you can rizz the road with car
    steeringResponse: 20, // How fast your rizz angle works for road
    enginePower: 900, // Power of your rizzing source
    friction: -55, // The aura minus you gets naturally from road
    drag: -0.06, //  sliding on curves : ) be gentle
    braking: 900, // stop rizzing
    maxSpeedReverse: 250, // go back
    slipSpeed: 400, // gliding on curves warning you again to be gentle
};
function updateSpeed(deltaTime) {
    if (keys.has("w")) {
        car.speed += car.acceleration * deltaTime;
    }

    if (keys.has("s")) {
        car.speed -= car.braking * deltaTime;
    }
    car.speed = Math.max(0, Math.min(car.maxSpeed, car.speed));
}
function UpdateCarPosition() {
    const cameraDistance =
        roadCanvas.roadPosition + (roadCanvas.zFar - camera.position);
    const roadCenter = roadCurve(cameraDistance);
    camera.x = roadCenter + car.worldX;
    car.x = canvas.width / 2;
}

// ========= This function registers the keys=====
const keys = new Set();
window.addEventListener("keydown", (ev) => {
    keys.add(ev.key.toLowerCase());
});
window.addEventListener("keyup", (ev) => {
    keys.delete(ev.key.toLowerCase()); // this gets the button we are pressing right know to get the current movement player is doing
});
function moveRoad(deltaTime) {
    roadCanvas.roadPosition += car.speed * deltaTime;
}

// ===================ENDS===============================
// ============ This Draws the CAR ==================
function drawCar() {
    const carWidth = 120;
    const carHeight = 60;
    ctx.save();
    ctx.drawImage(
        img,
        car.frameX,
        0,
        64,
        32,
        car.x - carWidth / 2,
        car.y - 3 * carHeight,
        1.3 * carWidth,
        1.8 * carHeight,
    );
    ctx.restore();
}
// ============= This moves the car==========
// This also converts  world coordinates into canvas coordinates

function projectPoint(worldX, z) {
    const scale = roadCanvas.depth / z; // This calculates scale using magnification formula here Z is the distance from the eye
    const screenX = canvas.width / 2 + worldX * scale;
    const screenY = roadCanvas.horizon + roadCanvas.height * scale;
    return {
        x: screenX,
        y: screenY,
        scale: scale,
    };
}

// ==================== ENDS===============
// ======= Road polygon drawing function
function drawingRoadPolygon(nearLeft, nearRight, farLeft, farRight, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(farLeft.x, farLeft.y);
    ctx.lineTo(farRight.x, farRight.y);
    ctx.lineTo(nearRight.x, nearRight.y);
    ctx.lineTo(nearLeft.x, nearLeft.y);
    ctx.closePath();
    ctx.fill();
}
// ================ ENDS==================

// This calculates the four corners of each segment you see on road
function drawingRoadSegments(zNear, zFar, halfWidth, color, shoulderColor) {
    // This is calculating the shoulder corners
    const shoulderLeftNear = projectRoadPoint(-halfWidth - 12, zNear);
    const shoulderRightNear = projectRoadPoint(halfWidth + 12, zNear);
    const shoulderLeftFar = projectRoadPoint(-halfWidth - 12, zFar);

    const shoulderRightFar = projectRoadPoint(halfWidth + 12, zFar);
    drawingRoadPolygon(
        shoulderLeftNear,
        shoulderRightNear,
        shoulderLeftFar,
        shoulderRightFar,
        shoulderColor,
    );
    const nearLeft = projectRoadPoint(-halfWidth, zNear);
    const nearRight = projectRoadPoint(halfWidth, zNear);

    const farLeft = projectRoadPoint(-halfWidth, zFar);
    const farRight = projectRoadPoint(halfWidth, zFar);

    drawingRoadPolygon(nearLeft, nearRight, farLeft, farRight, color);
}
// ==================== ENDS===============

// Creates the sequence of roads line by line ( remember it doesn't calculate it just creates new segmenets by calling drawingRoadSegments with new values)
function generateRoad() {
    const segmentLength = 40;
    const roadOffset = roadCanvas.roadPosition % segmentLength;
    for (let z = roadCanvas.zFar; z > roadCanvas.zNear; z -= segmentLength) {
        const zFar = z - roadOffset;
        const zNear = zFar - segmentLength;
        let segmenetIndex = Math.floor(
            (z - roadOffset + roadCanvas.roadPosition) / segmentLength,
        );
        const alternateRoadSegment = Math.floor(segmenetIndex / 3) % 2;
        const roadColor = "#45474b";
        const shoulderColor = alternateRoadSegment ? "white" : "red";
        drawingRoadSegments(
            zNear,
            zFar,
            roadCanvas.roadHalfWidth,
            roadColor,
            shoulderColor,
        );
    }
}
// This is calling generates road to actually generating road haha : ) lol
// =========== ENDS ================
function drawEnviroment() {
    ctx.fillStyle = "green";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (skyImg.complete) {
        ctx.drawImage(skyImg, 0, 0, canvas.width, roadCanvas.horizon);
    }

    // This generates the hills
    if (hillImg.complete) {
        const hillsWidth = canvas.width;
        const horizonY =
            roadCanvas.horizon +
            roadCanvas.height * (roadCanvas.depth / roadCanvas.zFar);
        const hillsHeight =
            hillsWidth * (hillImg.naturalHeight / hillImg.naturalWidth) - 8;
        ctx.drawImage(
            hillImg,
            0,
            horizonY - hillsHeight,
            hillsWidth,
            hillsHeight,
        );
    }

    generateRoad();
    drawCar();
}
// ======= This function steers the car in left right just doesn't changes car looks for now =========
function steerCar(deltaTime) {
    let targetSteering = 0;

    if (keys.has("a")) {
        targetSteering = -car.maxSteeringAngle;
        car.frameX = 0;
    } else if (keys.has("d")) {
        targetSteering = car.maxSteeringAngle;
        car.frameX = 128;
    } else {
        car.frameX = 64;
    }
    // This rolls towards the direction of  car handle rolling
    car.steeringAngle +=
        (targetSteering - car.steeringAngle) * car.steeringResponse * deltaTime;
    const turnRate = (car.speed / car.wheelBase) * Math.tan(car.steeringAngle);
    car.angle += turnRate * deltaTime;
    car.worldX += car.speed * Math.sin(car.angle) * deltaTime;
}
// ================ ENDS ================
let lastTime = 0;
function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
    updateSpeed(deltaTime);
    steerCar(deltaTime);
    moveRoad(deltaTime);
    UpdateCarPosition();
    lastTime = timestamp;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawEnviroment();
    requestAnimationFrame(gameLoop);
}
