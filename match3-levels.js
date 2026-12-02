// Purrfect Match levels. 4 worlds of 10, each hosted by a cat.
// map: "." cell, " " hole, "f"/"F" fur (1/2 layers), "b"/"B" box (1/2 hits). Colours: 0 fish, 1 yarn, 2 paw, 3 bell, 4 mouse, 5 heart.
// moves and stars were tuned with tools/match3-sim.js (a greedy bot); stars = [1★ score, 2★, 3★]. For score levels 1★ is the target.
(function(root){
const WORLDS=[
  {cat:"Glorg",  name:"Living Room", level:"Easy"},
  {cat:"Sushi",  name:"Kitchen",     level:"Medium"},
  {cat:"Squeex", name:"Garden",      level:"Hard"},
  {cat:"Mojito", name:"Rooftop",     level:"Expert"},
];
const FULL=["........","........","........","........","........","........","........","........"];
const LEVELS=[
// ---------- World 1: Glorg's Living Room ----------
{name:"First Pounce", colors:5, moves:15, goals:[{t:"score",n:4000}], stars:[4000,10500,16000], map:[
".......",".......",".......",".......",".......",".......","......."]},
{name:"Fish & Yarn", colors:5, moves:14, goals:[{t:"color",c:0,n:20},{t:"color",c:1,n:20}], stars:[4500,9500,13500], map:FULL},
{name:"Cushion", colors:5, moves:18, goals:[{t:"score",n:8000}], stars:[8000,19500,26500], map:[
" ...... ","........","........","........","........","........","........"," ...... "]},
{name:"Hairy Rug", colors:5, moves:10, goals:[{t:"fur"}], stars:[5500,9500,14500], map:[
"........","........","..ffff..","..ffff..","..ffff..","..ffff..","........","........"]},
{name:"Jingle", colors:5, moves:24, goals:[{t:"color",c:3,n:30}], stars:[6000,10000,13000], map:[
"........","........","........","...  ...","...  ...","........","........","........"]},
{name:"Cardboard", colors:5, moves:8, goals:[{t:"box"}], stars:[2500,6000,9500], map:[
"........","........","........","bbbbbbbb","........","........","........","........"]},
{name:"Cross Fur", colors:5, moves:27, goals:[{t:"fur"}], stars:[10500,18500,23500], map:[
"f......f",".f....f.","..f..f..","...ff...","...ff...","..f..f..",".f....f.","f......f"]},
{name:"Lost Socks", colors:5, moves:21, goals:[{t:"sock",n:2}], socks:{max:2}, stars:[7500,13500,18500], map:FULL},
{name:"Box Fort", colors:5, moves:14, goals:[{t:"fur"},{t:"box"}], stars:[6500,12500,16500], map:[
"........","..ffff..",".fbbbbf.",".fb..bf.",".fb..bf.",".fbbbbf.","..ffff..","........"]},
{name:"Glorg's Paw", colors:5, moves:16, goals:[{t:"fur"},{t:"color",c:2,n:25}], stars:[9000,15500,19500], map:[
".ff..ff.",".ff..ff.","........","..ffff..",".ffffff.",".ffffff.","..ffff..","........"]},
// ---------- World 2: Sushi's Kitchen ----------
{name:"Six Flavours", colors:6, moves:22, goals:[{t:"score",n:5500}], stars:[5500,9500,14000], map:FULL},
{name:"Sticky Floor", colors:5, moves:14, goals:[{t:"fur"}], stars:[9000,15000,20500], map:[
"........","........","..FFFF..","..FFFF..","..FFFF..","..FFFF..","........","........"]},
{name:"Pantry", colors:5, moves:15, goals:[{t:"box"}], stars:[6500,12000,17500], map:[
"........","........","BBBBBBBB","........","........","bbbbbbbb","........","........"]},
{name:"Sock Drawer", colors:6, moves:45, goals:[{t:"sock",n:2}], socks:{max:2}, stars:[13000,16500,20500], map:[
"........","........","........","........","........","........","........","........","........"]},
{name:"Fishbowl", colors:6, moves:16, goals:[{t:"fur"}], stars:[4500,7500,9000], map:[
"  ....  "," ...... ","..ffff..",".ffffff.",".ffffff.","..ffff.."," ...... ","  ....  "]},
{name:"Snack Time", colors:6, moves:26, goals:[{t:"color",c:0,n:25},{t:"color",c:5,n:25}], stars:[5000,10000,12000], map:FULL},
{name:"Countertop", colors:5, moves:18, goals:[{t:"fur"},{t:"box"}], stars:[8500,14000,17000], map:[
"........","........","bbbbbbbb","ffffffff","ffffffff","bbbbbbbb","........","........"]},
{name:"Laundry Day", colors:6, moves:37, goals:[{t:"sock",n:2}], socks:{max:2}, stars:[10500,14000,17000], map:[
"........","........","........","b..bb..b","........","........","........","........"]},
{name:"Shedding Season", colors:5, moves:28, goals:[{t:"fur"}], stars:[17000,25500,32000], map:[
"ffffffff","ffffffff","ffffffff","ffffffff","ffffffff","ffffffff","ffffffff","ffffffff"]},
{name:"Sushi's Feast", colors:6, moves:43, goals:[{t:"fur"},{t:"sock",n:2}], socks:{max:2}, stars:[14000,19000,22500], map:[
"........","........",".FFFFFF.",".F....F.",".F....F.",".FFFFFF.","........","........"]},
// ---------- World 3: Squeex's Garden ----------
{name:"Flower Bed", colors:6, moves:29, goals:[{t:"fur"}], stars:[8500,12000,13500], map:[
"..f..f..",".fff.fff","..f..f..","........","........","..f..f..",".fff.fff","..f..f.."]},
{name:"Garden Wall", colors:6, moves:21, goals:[{t:"box"}], stars:[5000,8500,11000], map:[
"........","........","B.B.B.B.",".B.B.B.B","........","........","........","........"]},
{name:"Butterflies", colors:6, moves:35, goals:[{t:"color",c:2,n:24},{t:"color",c:3,n:24}], stars:[5000,8500,10000], map:[
"..    ..","...  ...","........","........","........","........","...  ...","..    .."]},
{name:"Pond", colors:6, moves:26, goals:[{t:"score",n:4000}], stars:[4000,6500,8500], map:[
"........","........","..    ..","..    ..","........","........","........","........"]},
{name:"Molehills", colors:6, moves:28, goals:[{t:"fur"},{t:"box"}], stars:[8500,13000,15500], map:[
"........",".bF..Fb.",".FF..FF.","........","........",".FF..FF.",".bF..Fb.","........"]},
{name:"Clothesline", colors:6, moves:42, goals:[{t:"sock",n:3}], socks:{max:3}, stars:[13000,18500,21500], map:[
"........","........","........","........","........","........","........","........","........"]},
{name:"Hedge Maze", colors:6, moves:18, goals:[{t:"box"}], stars:[5000,8000,10000], map:[
"........","bbb..bbb","........","..bbbb..","........","bbb..bbb","........","........"]},
{name:"Muddy Paws", colors:6, moves:44, goals:[{t:"fur"}], stars:[14000,19000,24500], map:[
".FF..FF.",".FF..FF.","........","...FF...","...FF...","........",".FF..FF.",".FF..FF."]},
{name:"Birdwatching", colors:6, moves:31, goals:[{t:"color",c:1,n:30},{t:"fur"}], stars:[8000,12500,16000], map:[
"........","........","ffffffff","f......f","f......f","ffffffff","........","........"]},
{name:"Squeex's Hideout", colors:6, moves:39, goals:[{t:"fur"},{t:"box"}], stars:[12000,16000,18500], map:[
"........","........","..BBBB..","..BffB..","..BffB..","..BBBB..","ffffffff","ffffffff"]},
// ---------- World 4: Mojito's Rooftop ----------
{name:"Chimney", colors:6, moves:14, goals:[{t:"fur"}], stars:[3500,5500,7000], map:[
"   ..   ","   ..   ","  ....  "," ...... ","..FFFF..","..FFFF..","........","........"]},
{name:"Skylight", colors:6, moves:24, goals:[{t:"box"},{t:"fur"}], stars:[8500,12000,14500], map:[
"........",".BBBBBB.",".BffffB.",".BffffB.",".BffffB.",".BBBBBB.","........","........"]},
{name:"Gutter", colors:6, moves:44, goals:[{t:"sock",n:3}], socks:{max:3}, stars:[12000,16000,19500], map:[
"........","........","........",". .. . .","........","........","........","........","........"]},
{name:"Moonlight", colors:6, moves:28, goals:[{t:"score",n:7500}], stars:[7500,10500,13000], map:[
"  ....  "," ...... ","........","........","........","........"," ...... ","  ....  "]},
{name:"Tiles", colors:6, moves:38, goals:[{t:"fur"}], stars:[12000,17000,19000], map:[
"f.f.f.f.",".f.f.f.f","f.f.f.f.",".f.FF.f.",".f.FF.f.","f.f.f.f.",".f.f.f.f","f.f.f.f."]},
{name:"Antenna", colors:6, moves:30, goals:[{t:"box"},{t:"color",c:4,n:30}], stars:[8000,12000,14000], map:[
"...BB...","...BB...","........","BB....BB","........","........","..bbbb..","........"]},
{name:"Rain Gutter", colors:6, moves:46, goals:[{t:"sock",n:3},{t:"fur"}], socks:{max:3}, stars:[14000,18000,20500], map:[
"........","........","........","........","........","........","........","ffffffff"]},
{name:"Pigeon Party", colors:6, moves:30, goals:[{t:"color",c:0,n:35},{t:"color",c:1,n:35},{t:"color",c:2,n:35}], stars:[9000,13000,15500], map:FULL},
{name:"Satellite Dish", colors:6, moves:45, goals:[{t:"fur"},{t:"box"}], stars:[14500,18500,21000], map:[
"ffffffff","f......f","f.BBBB.f","f.B..B.f","f.B..B.f","f.BBBB.f","f......f","ffffffff"]},
{name:"Mojito's Throne", colors:6, moves:43, goals:[{t:"fur"},{t:"box"},{t:"sock",n:2}], socks:{max:2}, stars:[18000,22500,26500], map:[
"........","B......B","FFFFFFFF","F.BBBB.F","F......F","FFFFFFFF","........","........","........"]},
];
const api={WORLDS,LEVELS};
if (typeof module!=="undefined"&&module.exports) module.exports=api; else root.Match3Levels=api;
})(typeof window!=="undefined"?window:globalThis);
