const camera = document.getElementById("camera");
const ctx = camera.getContext("2d");
camera.width = 480;
camera.height = 270;
ctx.fillStyle = "#5b9654";
ctx.fillRect(0, 0, camera.width, camera.height);
ctx.imageSmoothingEnabled = false;
const grass = [
    [20, 30],
    [65, 80],
    [100, 40],
    [40, 100],
    [90, 220],
    [130, 140],
    [350, 50],
    [400, 90],
    [440, 30],
    [370, 190],
    [420, 230],
    [340, 140],
];
ctx.fillStyle = "#b7ad91"; //Sideway rectangle with bigger size illusion of sideways it is actually  a whole triangle under ashphalt road got you
ctx.fillRect(160, 0, 160, 270);
ctx.fillStyle = "#45474b"; // this colors the road that is covering sideway triangle and giving road illusion
ctx.fillRect(168, 0, 144, 270);
ctx.fillStyle = "#e8dfbd"; // This adds thin rectangles usually painted on road actually the loop after this does that it just changes brush color lol

for (let y = 0; y < 270; y += 24) {
    ctx.fillRect(239, y, 2, 12);
}
