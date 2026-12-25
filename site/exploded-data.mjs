// Positions on the fully separated drawing. At 0% the viewer uses the fitted
// transforms of the first scene. Indices identify its meshes, not part numbers.
export const width=1680, height=940
export const zones=[
 ['A','Flaps lever',0,0,263,253],
 ['B','Speed brake',270,0,355,253],
 ['C','CAGE & MIC',634,0,310,253],
 ['D','Grip',954,0,305,253],
 ['E','Long lever',1268,0,412,253],
 ['F','Front to back',0,263,1254,286],
 ['G','Wire box',1262,263,418,286],
 ['H','Flaps pivot',0,559,540,165],
 ['J','Throttle pivot',548,559,540,165],
 ['K','Throttle stops',1096,559,584,165],
 ['L','18 wires',0,734,1680,206]
]
// Source, destination (kit drawing position), insulation, cm, cut, first fit,
// destination step, source piece, destination piece, intermediate path indices.
// Post C is in the grip. A and B are in the rear box.
export const wires=[
 ['Flaps L','Post A','red',45,7,26,200,4,215,[36]],
 ['Flaps M','H2.4','black',45,7,27,204,4,224,[37]],
 ['Flaps R','H2.7','green',45,7,28,206,4,224,[38]],
 ['Throttle L','Post A','red',45,8,39,200,63,215,[189]],
 ['Throttle M','H2.2','blue',45,8,40,203,63,224,[188]],
 ['Throttle R','H2.5','white',45,8,41,205,63,224,[187]],
 ['Brake OUT','H7.5','red',75,9,43,212,141,230,[181,196]],
 ['OUT return','Post C','black',20,9,44,95,141,172,[]],
 ['Brake IN','H5.3','green',75,10,46,209,148,227,[182,197]],
 ['IN return','Post C','black',20,10,47,95,148,172,[]],
 ['MIC','H2.8','yellow',70,11,82,207,133,224,[180,195]],
 ['MIC return','Post C','black',15,11,83,95,133,172,[]],
 ['CAGE','H7.3','green',70,12,74,211,125,230,[179,194]],
 ['CAGE return','Post C','black',15,12,75,95,125,172,[]],
 ['Post C','Post B','black',60,13,88,198,172,211,[178,193]],
 ['Post A','H2.1','red',15,14,200,202,215,224,[]],
 ['Post B','H5.1','black',15,14,198,208,211,227,[]],
 ['Post B','H7.1','black',15,14,198,210,211,230,[]]
]
export const wireColor={red:'#de352c',black:'#1d2835',green:'#00865d',white:'#ffffff',blue:'#1566dc',yellow:'#ffca13'}
// Open positions for the middle of the slider. Components in each unit stay
// together as it moves away from the case. Leads follow the actual terminals.
export const shifts={
 flaps:[-225,68,88],front:[-443,-26,310],mount:[-360,-19,254],plate:[-275,-15,200],
 slot:[-146,-7,96],divider:[-70,-4,39],spacer:[12,0,0],back:[245,18,-145],
 flapSensor:[-223,-62,152],thrSensor:[180,-57,-120],lever:[105,65,-70],stops:[175,93,-95],
 grip:[105,120,-70],brake:[122,187,-66],cage:[37,142,-45],mic:[190,153,-30],
 box:[333,21,-206],jacks:[373,-47,-256],lid:[429,27,-297],mounting:[508,35,-351]
}
export function catalog(steps,smooth=false){
 const base=steps[0].base, parts=[]
 const add=(id,step,name,z,unit,x,y,w,h=w,ids=[id],extra={})=>{
  parts.push({id,step,name,z,unit,x,y,w,h,ids,...extra})
 }
 const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,j)=>lo+j)
 // Each installed screw has its own destination. Repeat-use guard screws
 // point at the final mounting steps, and appear only once.
 function screws(indices,step,z,unit,x,y,dx,dy,w=29,owner=null){
  indices.forEach((id,i)=>{
   let n=Array.isArray(step)?step[i]:step+i
   add(id,n,steps[n-1].what,z,unit,x+i*dx,y+i*dy,w,w,[id],{spec:base[id].spec,owner})
  })
 }
 function ferrule(id,step,z,unit,x,y,at,match){
  add(id,step,'Ferrule · '+steps[step-1].what.split(' · ')[0],z,unit,x,y,14,15,typeof id==='string'?[]:[id],{ferrule:true,at,match})
 }
 // Flaps lever and brace
 add(20,120,'Short hub','A','flaps',40,183,62,94)
 add(21,120,'Curved arm','A','flaps',93,129,60,156)
 add(24,123,'Flaps handle','A','flaps',39,68,55,64)
 screws([25,26],124,'A','flaps',66,57,0,25,20,24)
 screws([22,23],121,'A','flaps',75,188,0,23,20,21)
 screws([27],133,'A','flaps',41,238,0,0,22,20)
 add(28,135,'Lower brace','A','flaps',199,118,86,65)
 add(29,134,'Brace felt','A','flaps',197,58,68,47)
 screws([30,31],136,'A','flaps',166,189,54,0,35,28)
 // Brake unit
 add(137,42,'Switch body','B','brake',399,192,100,62)
 add(138,42,'D8 plunger','B','brake',401,129,33,34,seq(138,140))
 add(141,45,'OUT microswitch','B','brake',322,138,56,60,seq(141,145))
 add(148,48,'IN microswitch','B','brake',477,138,56,60,seq(148,152))
 for(const [i,n,x,y] of [[146,43,284,123],[147,44,284,145],[153,46,517,123],[154,47,517,145]])ferrule(i,n,'B','brake',x,y)
 add(155,50,'Flat cap','B','brake',529,204,83,59)
 screws([156,157],51,'B','brake',599,187,0,32,26,155)
 add(158,56,'Slider guard','B','brake',399,79,86,45)
 add(159,56,'Ridged slider','B','brake',319,67,52,48)
 add(160,53,'Stalk','B','brake',495,69,32,47)
 add(161,53,'Pusher','B','brake',547,74,31,34)
 screws([162],54,'B','brake',596,75,0,0,24,161)
 add(163,55,'3 × 6 mm pin','B','brake',495,39,22,12)
 screws([164,165],67,'B','brake',371,38,56,0,20,158)
 // Two stacks with the switch on the left and the cap on the right
 for(let i=0;i<2;i++){
  const b=120+i*8,n=69+i*8,unit=i?'mic':'cage',y=85+i*107,label=i?'MIC':'CAGE'
  const piece=(j,k,name,x,w,h=w)=>add(b+j,n+k,label+' '+name,'C',unit,x,y,w,h,j===5?[b+5,b+6]:[b+j])
  piece(5,4,'switch',679,36,54);piece(1,0,'standoff',719,30)
  piece(0,0,'body',760,44,57);piece(2,1,'spring',803,30,38)
  piece(3,2,'head',841,27,35);piece(7,7,'cap',914,46,60)
  screws([b+4],n+3,'C',unit,873,y,0,0,20,b+3)
  for(let j=0;j<2;j++)ferrule('b'+(n+5+j),n+5+j,'C',unit,646,y-10+20*j,b,n+5+j)
 }
 // Handle
 add(119,85,'Lower handle','D','grip',1064,137,114,124)
 add(136,65,'Upper handle','D','grip',1054,57,92,55)
 screws([166,167],92,'D','grip',985,48,0,34,27,136)
 add(168,96,'Outer sleeve','D','grip',1182,84,88,82)
 add(171,94,'Lower connector','D','grip',1174,186,71,75)
 screws([169,170],97,'D','grip',1238,65,0,35,24,168)
 screws([172],95,'D','grip',1176,238,0,0,21,171)
 screws([173,174],100,'D','grip',1232,174,0,32,22,171)
 screws([175],102,'D','grip',1113,225,0,0,27,171)
 screws([176,177],117,'D','grip',1006,226,41,0,33,171)
 add(117,87,'Brake tube · 20 cm','D','lever',968,165,14,124)
 add(118,88,'Button tube · 20 cm','D','lever',986,165,14,124)
 // Long lever
 add(76,103,'Long arm','E','lever',1450,139,95,208)
 add(77,103,'Left cable clip','E','lever',1383,74,36,51)
 add(80,106,'Right cable clip','E','lever',1516,74,36,51)
 screws([78,79],104,'E','lever',1328,58,0,34,28,77)
 screws([81,82],107,'E','lever',1570,58,0,34,28,80)
 add(83,109,'D8 plunger','E','lever',1619,87,44,50,seq(83,85))
 screws([86],110,'E','lever',1619,150,0,0,32,83)
 add(87,111,'Rotary damper','E','lever',1363,171,72,65,seq(87,114))
 screws([115,116],112,'E','lever',1295,151,0,38,29,87)
 screws([183],168,'E','lever',1375,230,0,0,26,76)
 add(190,175,'Upper wire clip','E','back',1542,172,78,46)
 screws([191,192],176,'E','back',1511,226,64,0,28,190)
 // Main plate stack, from the wheel toward the wire box
 add(50,154,'Tension wheel','F','front',69,451,53,69)
 add(49,153,'Wheel spacer','F','front',117,446,21,23)
 screws([51],155,'F','front',22,455,0,0,32,50)
 add(43,147,'Front cover','F','front',203,421,135,195)
 screws(seq(44,48),148,'F','front',138,318,33,0,24,43)
 add(32,138,'Front mounting plate','F','mount',354,419,134,201)
 add(0,126,'Flaps front plate','F','plate',512,419,133,198)
 add(35,141,'Slotted plate','F','slot',674,419,143,207)
 add(39,143,'Separator','F','divider',841,419,142,202)
 add(198,180,'Throttle spacer','F','spacer',995,419,123,205)
 add(52,161,'Backplate frame','F','back',1179,419,143,205)
 screws([33,34,40,41],[139,140,144,145],'F','mount',27,337,0,22,49,32)
 screws([200,201,202,203,204,205],[184,185,187,188,189,190],'F','back',1080,303,0,42,36,52)
 add(1,126,'Top felt strip','F','plate',476,302,61,24)
 add(2,127,'Step felt strip','F','plate',550,302,48,24)
 add(42,146,'Wire guard','F','divider',839,525,39,24)
 add(199,179,'Spacer felt','F','spacer',998,302,99,32)
 add(238,227,'Throttle label','F','divider',837,299,91,28)
 add(241,230,'Flaps label','F','slot',672,302,52,23)
 screws([239,240],228,'F','divider',775,297,122,0,17,238)
 screws([242,243],231,'F','slot',630,298,82,0,17,241)
 // Rear box, in the same order as the sockets on the lid
 add(206,192,'Angled wire box','G','box',1338,401,108,124)
 screws(seq(207,210),193,'G','box',1281,314,36,0,30,206)
 screws([211],197,'G','box',1364,496,0,0,25,206)
 screws([215],199,'G','box',1302,496,0,0,25,206)
 add(219,214,'Angled lid','G','lid',1471,401,103,124)
 screws(seq(220,223),215,'G','lid',1424,314,32,0,26,219)
 for(let j=0;j<3;j++)add(224+3*j,219+j,['H2','H5','H7'][j]+' socket','G','jacks',1430+67*j,502,43,53,seq(224+3*j,226+3*j))
 add(233,222,'Dovetail mount','G','mounting',1605,401,115,120)
 screws(seq(234,237),223,'G','mounting',1551,314,36,0,30,233)
 // Pivots
 for(let i=0;i<2;i++){
  const b=i?62:3,n=i?29:16,z=i?'J':'H',unit=i?'thrSensor':'flapSensor',x=i?548:0
  const piece=(j,k,name,dx,w,h=w,ids)=>add(b+j,n+k,name,z,unit,x+dx,648,w,h,ids)
  piece(0,0,'Three-tab base',53,73,92)
  piece(1,0,'Hall sensor',145,35,57,seq(b+1,b+4))
  piece(5,2,'Cork disc',202,50,69)
  piece(7,3,'5 mm cube magnet',256,29,33,[b+7,b+8])
  piece(6,3,'Pivot peg',309,49,62)
  piece(9,4,'6803 bearing',376,58,66)
  piece(10,5,i?'Toothed cover':'Smooth cover',459,70,95)
  for(let j=0;j<3;j++)ferrule('p'+(n+10+j),n+10+j,z,unit,x+109,627+21*j,b,n+10+j)
  screws([b+11,b+12,b+13],n+7,z,unit,x+516,613,0,35,28,b+10)
  screws(i?[184,185,186]:[17,18,19],i?171:129,z,unit,x+23,711,41,0,30,b)
 }
 add(58,160,'Friction felt','K','stops',1164,649,103,79)
 add(54,156,smooth?'Smooth strip':'Three-click strip','K','stops',1317,649,122,88)
 add(53,156,'Friction block','K','stops',1483,649,137,95)
 screws([55,56,57],157,'K','stops',1396,611,0,39,30,54)
 screws([59,60,61],162,'K','stops',1616,611,0,39,36,53)
 wires.forEach(([from,to,color,cm,cut,step,end,source,dest,paths],i)=>{
  const id='W'+String(i+1).padStart(2,'0')
  add(id,step,from+' → '+to,'L','wire',280+560*Math.floor(i/6),782+27*(i%6),235,17,[],
   {wire:true,from,to,color,cm,cut,end,source,dest,paths})
 })
 return parts
}

// Reflow the same separated groups to use the height of a portrait screen.
// One lead per row in the zoomed wire view keeps the endpoints readable.
export function portrait(z,x,y,index,focus){
 if(focus==='L')return [280,75+index*44,.93]
 if(focus)return [x,y,1]
 if(z==='L')return [242+484*Math.floor(index/9),1248+28*(index%9),.73]
 const [,,left,top]=zones.find(g=>g[0]===z)
 const [a,b,s]={
  A:[0,0,1],B:[270,0,1],C:[646,0,1],D:[66,271,1.03],E:[439,271,1.03],
  F:[0,554,.77],G:[0,807,1.01],H:[449,805,.94],J:[449,987,.94],K:[0,1091,.74]
 }[z]
 return [a+(x-left)*s,b+(y-top)*s,s]
}
