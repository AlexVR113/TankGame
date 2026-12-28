var canv;
var c;
var keys = {up:false,down:false,left:false,right:false};
var gameRunning = true;
var gameSetting = {refreshRate:720,width:0,height:0,bulletSpeed:0,bulletSize:5,rapidFireRate:60,wallSize:0};
var camera = {x:0,y:0,box:{innerWidth:0,innerHeight:0,outerWidth:0,outerHeight:0},viewport:{width:0,height:0},innerSpeed:0,outerSpeed:0};
var intervID;
var player = {x:0,y:0,theta:0,delta:4,size:31,mx:0,my:0,turretSize:0,prevDrivePos:0};
var bullets = [];
var avail = [];
var rend = [];
var tankCanv;
var tank;
var canRapidFire = true;
var rapidFireID;
var FPS = 0;
var frames = 0;
var loading = true;
var debugMode = false;
function init() {
	keys = {up:false,down:false,left:false,right:false};
	canv.width = window.innerWidth - 6;
	canv.height = window.innerHeight - 6;
	gameSetting.width = canv.width*2;
	gameSetting.height = canv.height*2;

	gameSetting.bulletSpeed = 840/gameSetting.refreshRate;
	
	gameSetting.wallSize = Math.floor(window.innerWidth*.015);

	player.delta = 480/gameSetting.refreshRate;
	player.size = Math.floor(window.innerWidth/30);

	if(player.size%2 == 0) {
		player.size--;
	}


	player.turretSize = player.size/4;
	if(player.turretSize%2 == 0) {
		player.turretSize--;
	}
	tankCanv.width = player.size*1.5;
	if(tankCanv.width%2 == 0) {
		tankCanv.width--;
	}
	tankCanv.height = tankCanv.width;
	
	
	gameSetting.bulletSize = Math.floor(player.size/9);
	if(gameSetting.bulletSize%2 == 0) {
		gameSetting.bulletSize++;
	}

	camera.box.outerWidth = .5*window.innerWidth;
	camera.box.innerWidth = 1/3*window.innerWidth;
	camera.box.outerHeight = .5*window.innerHeight;
	camera.box.innerHeight = 1/3*window.innerHeight;
	camera.viewport.width = window.innerWidth;
	camera.viewport.height = window.innerHeight;
	player.x = camera.viewport.width/2;
	player.y = camera.viewport.height/2;
	FPS = 0;
	frames = 0;
	camera.innerSpeed = 6;
	camera.outerSpeed = 8;
}
window.onload = function () {	
	canv = document.getElementById("gameArea")
	c = canv.getContext("2d");
	tankCanv = document.getElementById("tankRender");
	tank = tankCanv.getContext("2d");


	for(var i = 79;i>=0;i--) {
		avail.push(i);
		bullets.push({x:0,y:0,dx:0,dy:0});
	}

	canv.addEventListener("mousemove",function (e) {
		player.mx = e.clientX;
		player.my = e.clientY;
	});
	canv.addEventListener("click",handleShooting);
	//canv.addEventListener("mousedown",rapidFireStart);
	canv.addEventListener("mousedown",function(e) {
		if(e.which == 3) {
			return;
		} else {
			rapidFireStart(e);
		}

	})
	//canv.addEventListener("mouseup",rapidFireStop)
	canv.addEventListener("mouseup",function(e) {
		if(e.which == 3) {
			return;
		} else {
			rapidFireStop();
		}
	})
	setTimeout(function () {
		loading = false;
		startClock();
	},1001);
	requestAnimationFrame(findRS);
}


window.addEventListener("keydown", function (e) {
	if(e.key == "w" || e.key == "ArrowUp") {
		keys.up = true;
	}
	if(e.key == "s" || e.key == "ArrowDown") {
		keys.down = true;
	}
	if(e.key == "a" || e.key == "ArrowLeft") {
		keys.left = true;
	}
	if(e.key == "d" || e.key == "ArrowRight") {
		keys.right = true;
	}
});
window.addEventListener("keyup", function (e) {
		if(e.key == "w" || e.key == "ArrowUp") {
		keys.up = false;
	}
	if(e.key == "s" || e.key == "ArrowDown") {
		keys.down = false;
	}
	if(e.key == "a" || e.key == "ArrowLeft") {
		keys.left = false;
	}
	if(e.key == "d" || e.key == "ArrowRight") {
		keys.right = false;
	}
});

function findRS() {
	if(loading) {
		frames++;
		gameSetting.refreshRate = Math.round(frames/5)*5;
		requestAnimationFrame(findRS);
	}
}

function rapidFireStart() {
	setTimeout(function() {
		rapidFireID = setInterval(function() {
			if(canRapidFire) {
				handleShooting({clientX:player.mx,clientY:player.my});
			}
		},gameSetting.rapidFireRate);
	},20)
}
function rapidFireStop() {
	clearInterval(rapidFireID);
}

function handleShooting(e) {
	canRapidFire = false;
	setTimeout(function() {
		canRapidFire = true;
	},21)
	//console.log("Shoot");
	var bullTheta = calcBulletTheta(e.clientX - player.x,e.clientY - player.y);
	var index = avail.pop();
	if(bullTheta >= 0 && bullTheta < 90) {
		rend.push(index);
		bullets[index].x = player.x;
		bullets[index].y = player.y;
		bullets[index].dx = -1*gameSetting.bulletSpeed*Math.cos(bullTheta*Math.PI/180);
		bullets[index].dy = gameSetting.bulletSpeed*Math.sin(bullTheta*Math.PI/180);
		//console.log("q1");
	} else if(bullTheta >= 90 && bullTheta < 180) {
		bullets[index].x = 1;
		rend.push(index);
		bullets[index].x = player.x;
		bullets[index].y = player.y;
		bullets[index].dx = -1*gameSetting.bulletSpeed*Math.cos(bullTheta*Math.PI/180);
		bullets[index].dy = gameSetting.bulletSpeed*Math.sin(bullTheta*Math.PI/180);
		//console.log("q2");
	} else if(bullTheta >= 180 && bullTheta < 270) {
		bullets[index].x = 1;
		rend.push(index);
		bullets[index].x = player.x;
		bullets[index].y = player.y;
		bullets[index].dx = -1*gameSetting.bulletSpeed*Math.cos(bullTheta*Math.PI/180);
		bullets[index].dy = gameSetting.bulletSpeed*Math.sin(bullTheta*Math.PI/180);
		//console.log("q3");
	} else if(bullTheta >= 270 && bullTheta <=360) {
		bullets[index].x = 1;
		rend.push(index);
		bullets[index].x = player.x;
		bullets[index].y = player.y;
		bullets[index].dx = -gameSetting.bulletSpeed*Math.cos(bullTheta*Math.PI/180);
		bullets[index].dy = gameSetting.bulletSpeed*Math.sin(bullTheta*Math.PI/180);
		//console.log("q4");
	}
}

function stopClock() {
	gameRunning = false;
	clearInterval(intervID);
}

function startClock() {
	gameRunning = true;
	init();
	setTimeout(function() {
		intervID = window.setInterval(function() {
			FPS = frames;
			frames = 0;
			//console.log(FPS);
		},1000);
		requestAnimationFrame(game);
	},100)
}

function calcTheta() {
	player.theta = (Math.atan2(player.y - player.my,player.mx-player.x)*(180/Math.PI) + 180);
}

function calcBulletTheta(x,y) {
	return (Math.atan2(y,x)*(-180/Math.PI)) + 180;
}

function drivePosRender(pos) {
	player.prevDrivePos = pos;
	if(pos == 1) {
		tank.rotate(Math.PI/4);
	} else if(pos == 2) {
		tank.rotate(Math.PI/-4);
	} else if(pos == 3) {
		
	} else if(pos == 4) {
		tank.rotate(Math.PI/2);
	}
}

function game() {
	calcTheta();
	if(keys.up) {
		if((player.y - Math.floor(player.size/2)) - player.delta < gameSetting.wallSize) { 
			player.y = Math.floor(player.size/2) + gameSetting.wallSize;
		} else { 
			player.y -= player.delta;
		}
	}
	if(keys.down) {
		if((player.y + Math.floor(player.size/2)) + player.delta > gameSetting.height - gameSetting.wallSize) {
			player.y = gameSetting.height - Math.floor(player.size/2) - gameSetting.wallSize;
		} else {
			player.y += player.delta;
		}
	}
	if(keys.left) {
		if((player.x - Math.floor(player.size/2)) - player.delta <= gameSetting.wallSize) {
			player.x = Math.ceil(player.size/2) + gameSetting.wallSize;
		} else {
			player.x -= player.delta;
			
		}
	}
	if(keys.right) {
		if((player.x + Math.floor(player.size/2)) + player.delta >= gameSetting.width - gameSetting.wallSize) {
			player.x = gameSetting.width - Math.floor(player.size/2) - gameSetting.wallSize;
		} else {
			player.x += player.delta;
		}
	}
	
	c.clearRect(-1*window.innerWidth,-1*window.innerHeight,gameSetting.width*2,gameSetting.height*2);
	c.fillStyle = "yellow";
	var newRend = [];
	while(rend.length>0) {
		var a = rend.pop();
		if
		(
			(bullets[a].x + bullets[a].dx - gameSetting.bulletSize/2 > gameSetting.wallSize)
			&&
			(bullets[a].x + bullets[a].dx + gameSetting.bulletSize/2 < gameSetting.width - gameSetting.wallSize)
			&&
			(bullets[a].y + bullets[a].dy - gameSetting.bulletSize/2 > gameSetting.wallSize)
			&&
			(bullets[a].y + bullets[a].dy + gameSetting.bulletSize/2 < gameSetting.height - gameSetting.wallSize)
		) {
			newRend.push(a);
			bullets[a].x += bullets[a].dx;
			bullets[a].y += bullets[a].dy;
			c.fillRect(bullets[a].x - gameSetting.bulletSize,bullets[a].y - gameSetting.bulletSize,gameSetting.bulletSize,gameSetting.bulletSize)
		} else {
			avail.push(a);
		}
	}
	rend = newRend;

	tank.resetTransform();
	tank.clearRect(0,0,tankCanv.width,tankCanv.height);
	tank.translate(Math.ceil(tankCanv.width/2),Math.ceil(tankCanv.height/2));
	if((keys.up&&keys.right)||(keys.down&&keys.left)) {
		drivePosRender(1)
	} else if((keys.down&&keys.right)||(keys.up&&keys.left)) {
		drivePosRender(2)
	} else if(keys.up||keys.down) {
		drivePosRender(3)
	} else if(keys.left||keys.right) {
		drivePosRender(4)
	} else {
		drivePosRender(player.prevDrivePos)
	}
	tank.fillStyle = "black";
	tank.fillRect(-1*Math.floor(player.size/2),-1*Math.floor(player.size/2),player.size,player.size);
	tank.fillStyle = "rgb(0,70,0)";
	tank.fillRect(-1*Math.floor((player.size*.7)/2),-1*Math.floor(player.size/2),player.size*.7,player.size);
	c.drawImage(tankCanv,player.x-Math.floor(player.size/2)-Math.floor((tankCanv.width-player.size)/2),player.y-Math.floor(player.size/2)-Math.floor((tankCanv.height-player.size)/2));

	
	tank.resetTransform();
	tank.clearRect(0,0,tankCanv.width,tankCanv.height);
	tank.translate(Math.ceil(tankCanv.width/2),Math.ceil(tankCanv.height/2));
	tank.rotate(player.theta*Math.PI/-180);
	tank.fillStyle = "rgb(0,80,0)";
	tank.beginPath();
	tank.arc(0,0,player.size/3,0,Math.PI*2);
	tank.fill();
	tank.fillStyle = "rgb(0,110,0)";
	tank.beginPath();
	tank.arc(0,0,player.size/5,0,Math.PI*2);
	tank.fill();
	tank.fillStyle = "black";
	tank.fillRect(-2*player.turretSize,-1*Math.floor(player.turretSize/2),player.turretSize*2-1,player.turretSize);
	
	

	c.fillStyle = "rgb(0,70,0)";
	c.drawImage(tankCanv,player.x-Math.floor(player.size/2)-Math.floor((tankCanv.width-player.size)/2),player.y-Math.floor(player.size/2)-Math.floor((tankCanv.height-player.size)/2));
	
	c.lineWidth = gameSetting.wallSize;
	c.strokeStyle = "rgb(0,0,0,1)";
	c.strokeRect(gameSetting.wallSize/2,gameSetting.wallSize/2,gameSetting.width - gameSetting.wallSize,gameSetting.height - gameSetting.wallSize);
	if(gameRunning) {
		requestAnimationFrame(game);
		frames++
	}
	solveCameraMotion();
}

function solveCameraMotion() {
	if(!debugMode) {
		if( keys.up || keys.down || keys.left || keys.right ) {


		} else {
			// adjust camera X
			if(player.x > camera.x + gameSetting.width/4) {

				// right side
				if(player.x > camera.x + gameSetting.width/4 + camera.box.innerWidth/2) {
					if(player.x > camera.x + gameSetting.width/4 + camera.box.outerWidth/2) {
						// camera last movement
						camera.x += camera.outerSpeed;
						console.log(1);
					} else {
						// camera first movement
						camera.x += camera.innerSpeed;
						console.log(2);
					}
				} else {
					// camera deadzone
					if(player.x < camera.x + gameSetting.width/4 + player.delta) {
						camera.x = player.x - gameSetting.width/4;
						console.log(3);
					} else {
						camera.x += player.delta;
						console.log(4);
					}
				}

			} else {

				// left side
				if(player.x < camera.x + gameSetting.width/4 - camera.box.innerWidth/2) {
					if(player.x < camera.x + gameSetting.width/4 - camera.box.outerWidth/2) {
						// camera last movement
						camera.x -= camera.outerSpeed;
						console.log(5);
					} else {
						// camera first movement
						camera.x -= camera.innerSpeed;
						console.log(6);
					}
				} else {
					// camera deadzone
					if(player.x > camera.x + gameSetting.width/4 - player.delta) {
						camera.x = player.x - gameSetting.width/4;
						console.log(7);
					} else {
						camera.x -= player.delta;
						console.log(8);
					}
				}

			}

			// adjust camera Y
			if(player.x < camera.y + gameSetting.height/4) {
				// top side
				if(player.y < camera.y + gameSetting.height/4 - camera.box.innerHeight/4) {
					if(player.y < camera.y + gameSetting.height/4 - camera.box.outerHeight/4) {
						// camera last movement
						camera.y -= camera.outerSpeed/2;
						console.log(9);
					} else {
						// camera first movement
						camera.y -= camera.innerSpeed/2;
						console.log(10);
					}
				} else {
					// camera deadzone
					if(player.y > camera.y + gameSetting.height/4 - camera.box.innerHeight/4 + player.delta/2) {
						camera.y = player.y - gameSetting.height/4;
						console.log(11);
					} else {
						camera.y += player.delta/2;
						console.log(12);
					}
				}
			} else {
				// bottom side
				if(player.y > camera.y + gameSetting.height/4 + camera.box.innerHeight/4) {
					if(player.y > camera.y + gameSetting.height/4 + camera.box.outerHeight/4) {
						// camera last movement
						camera.y += camera.outerSpeed/2;
						console.log(13);
					} else {
						// camera first movement
						camera.y += camera.innerSpeed/2;
						console.log(14);
					}
				} else {
					// camera deadzone
					if(player.y < camera.y + gameSetting.height/4 + camera.box.innerHeight/4 + player.delta/2) {
						camera.y = player.y - gameSetting.height/4;
						console.log(15);
					} else {
						camera.y += player.delta/2;
						console.log(16);
					}
				}
			}

		}

		c.resetTransform();
		c.translate(-1*camera.x,-1*camera.y);

	} else {
		c.resetTransform();
		c.translate(-1*player.x + gameSetting.width/4,-1*player.y + gameSetting.height/4);
	}
}

function reloadGame() {
	stopClock();
	setTimeout(function() {
		startClock();
	},100)
}