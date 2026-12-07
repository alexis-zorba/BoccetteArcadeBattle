'use strict';

// Perspective camera looking at the centre of the cloth. Both drawing and picking use
// the same focal plane and the same camera basis. World x grows toward the player.
class ArcadeTableView {
    constructor(surface) {
        this.surface = surface;
        this.ctx = surface.getContext('2d');
    }

    resize(mode, degrees, maxWidth, maxHeight) {
        const yaw = mode === 'front' ? 0 : degrees*Math.PI/180;
        const elevation = mode === 'front' ? .61 : .92;
        this.cosYaw = Math.cos(yaw);
        this.sinYaw = Math.sin(yaw);
        this.sinEl = Math.sin(elevation);
        this.cosEl = Math.cos(elevation);
        this.distance = Math.hypot(width, height) * (mode === 'front' ? 1.18 : 1.6);
        const bounds = [];
        for (const x of [-26, width+26]) for (const y of [-26,height+26])
            for (const z of [-40,28]) bounds.push(this.cameraPoint(x,y,z));
        const xs = bounds.map(p=>p.u), ys = bounds.map(p=>p.v);
        this.left = Math.min(...xs);
        this.top = Math.min(...ys);
        const w = Math.max(...xs)-this.left, h = Math.max(...ys)-this.top;
        this.scale = Math.min((maxWidth-8)/w,(maxHeight-8)/h);
        this.w = Math.ceil(w*this.scale)+8;
        this.h = Math.ceil(h*this.scale)+8;
        const dpr = Math.min(2,window.devicePixelRatio || 1);
        this.surface.width = Math.ceil(this.w*dpr);
        this.surface.height = Math.ceil(this.h*dpr);
        this.ctx.setTransform(this.surface.width/this.w,0,0,this.surface.height/this.h,0,0);
    }

    cameraPoint(x,y,z) {
        const dx = x-width/2, dy = y-height/2;
        const along = dx*this.cosYaw + dy*this.sinYaw;
        const depth = this.distance-along*this.cosEl-z*this.sinEl;
        return {u:(dx*this.sinYaw-dy*this.cosYaw)/depth,
            v:(along*this.sinEl-z*this.cosEl)/depth, depth};
    }

    project(x,y,z=0) {
        const p = this.cameraPoint(x,y,z);
        return {x:4+(p.u-this.left)*this.scale, y:4+(p.v-this.top)*this.scale, scale:this.scale/p.depth};
    }

    clothPoint(x,y) {
        const u=(x-4)/this.scale+this.left, v=(y-4)/this.scale+this.top;
        const along=v*this.distance/(this.sinEl+v*this.cosEl);
        const side=u*(this.distance-along*this.cosEl);
        return {x:width/2+along*this.cosYaw+side*this.sinYaw, y:height/2+along*this.sinYaw-side*this.cosYaw};
    }

    render() {
        const ctx=this.ctx;
        ctx.clearRect(0,0,this.w,this.h);
        const path=(vertices,fill,stroke=null)=>{
            ctx.beginPath();
            vertices.forEach(([x,y,z],i)=>{const p=this.project(x,y,z); if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);});
            if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
            if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
        };
        const frame=(loX,loY,hiX,hiY,z)=>[[loX,loY,z],[hiX,loY,z],[hiX,hiY,z],[loX,hiY,z]];
        const rail=frame(-20,-20,width+20,height+20,7);
        // Visible vertical apron faces, then the wooden rail tops and cushion bevel.
        const camX = this.distance*this.cosEl*this.cosYaw, camY = this.distance*this.cosEl*this.sinYaw;
        const faces = [];
        if (Math.abs(camX)>width/2+20) faces.push(camX>0 ? [1,2,'#583b43'] : [3,0,'#583b43']);
        if (Math.abs(camY)>height/2+20) faces.push(camY>0 ? [2,3,'#49323a'] : [0,1,'#49323a']);
        for(const [a,b,color] of faces){
            const [x,y]=rail[a],[xx,yy]=rail[b];
            path([rail[a],rail[b],[xx,yy,-28],[x,y,-28]],color);
            path([[x,y,-19],[xx,yy,-19],[xx,yy,-15],[x,y,-15]],'#ce9060');
        }
        const wood=ctx.createLinearGradient(0,0,this.w,this.h);
        wood.addColorStop(0,'#a17a5a'); wood.addColorStop(.55,'#875838'); wood.addColorStop(1,'#ba8a61');
        path(rail,wood,'#d7ad7d');
        path(frame(-8,-8,width+8,height+8,7),'#407467');
        const cloth=ctx.createLinearGradient(0,0,this.w*.62,this.h);
        cloth.addColorStop(0,'#285f50'); cloth.addColorStop(.6,'#245a45'); cloth.addColorStop(1,'#1b4e3e');
        path(frame(0,0,width,height,0),cloth,'#254b40');
        for (const [x,sx] of [[0,1],[width,-1]]) for (const [y,sy] of [[0,1],[height,-1]]) {
            path([[x-20*sx,y-20*sy,8],[x+10*sx,y-20*sy,8],[x-8*sx,y-8*sy,8],[x-20*sx,y+10*sy,8]],'#beac8e');
        }
        ctx.setLineDash([5,4]);path([[width/2,0],[width/2,height]],null,'#94b9a2');ctx.setLineDash([]);
        const marker=(x,y,n)=>{
            const size=n%2?3:4.5;
            path([[x-size,y,7],[x,y-size,7],[x+size,y,7],[x,y+size,7]], n%2?'#b6bbc3':'#ffce70');
        };
        for(let i=0;i<=8;i++){const x=BALL_DIAMETER/2+i*(width-BALL_DIAMETER)/8;marker(x,-14,i);marker(x,height+14,i);}
        for(let i=0;i<=4;i++){const y=BALL_DIAMETER/2+i*(height-BALL_DIAMETER)/4;marker(-14,y,i);marker(width+14,y,i);}
        // Keep the Nino references upright at every camera angle, even on a phone.
        ctx.save();
        ctx.font = '600 ' + (this.w<230 ? 10 : 12) + 'px system-ui';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffdd83';
        const number=(x,y,n)=>{
            const p=this.project(x,y,1);
            ctx.strokeStyle='#1b493b';ctx.lineWidth=2.5;
            ctx.strokeText(n,p.x,p.y);ctx.fillText(n,p.x,p.y);
        };
        for (const i of [2,4,6]) number(BALL_DIAMETER/2+i*(width-BALL_DIAMETER)/8, height-22,120-10*i);
        number(width-22,height/2,20);
        ctx.restore();
        const trail=(points,color)=> {if(points.length>1)path(points.map(p=>[p.x,p.y,1]),null,color);};
        if(showGhost&&gameStarted)trail(ballPath,'#a7c7b1');
        const cue=activeBallNow();
        if(ready()&&power>0){
            ctx.save();
            const p=this.project(cue.x,cue.y), end=this.project(cue.x+reach()*Math.cos(heading()),cue.y+reach()*Math.sin(heading()));
            const corners=frame(0,0,width,height,0);
            path(corners,null);ctx.closePath();ctx.clip();
            ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(end.x,end.y);ctx.strokeStyle='#ffe2a0';ctx.stroke();
            if(showGhost)trail(getGhostPath(),'#b6dbd1');ctx.restore();
        }
        const pieces=[whiteBall,redBall,jackBall,...castle.pins.filter((pin,i)=>!shot?.fallen.has(i))];
        pieces.sort((a,b)=>this.cameraPoint(b.x,b.y,0).depth-this.cameraPoint(a.x,a.y,0).depth);
        for(const piece of pieces){
            const base=this.project(piece.x,piece.y);
            if(piece.radius){
                const p=this.project(piece.x,piece.y,piece.radius),r=piece.radius*p.scale;
                ctx.fillStyle='#153d3380';ctx.beginPath();ctx.ellipse(base.x+r*.15,base.y,r*1.12,r*.45,0,0,Math.PI*2);ctx.fill();
                const colors={white:['#fffef3','#ebdfb8','#a99674'],red:['#ffce9d','#ee6962','#a42e48'],blue:['#a4e7fd','#538cff','#263a9c']}[piece.color];
                const grad=ctx.createRadialGradient(p.x-r*.33,p.y-r*.4,r*.07,p.x,p.y,r);
                grad.addColorStop(0,colors[0]);grad.addColorStop(.59,colors[1]);grad.addColorStop(1,colors[2]);
                ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
                if(ready()&&piece===cue){ctx.strokeStyle='#ffdc84';ctx.beginPath();ctx.arc(p.x,p.y,r+2,0,Math.PI*2);ctx.stroke();}
            }else{
                const top=this.project(piece.x,piece.y,9);
                ctx.lineCap='round';ctx.lineWidth=Math.max(2,4*base.scale);ctx.strokeStyle=piece===castle.pins[0]?'#ff686f':'#fff4d1';
                ctx.beginPath();ctx.moveTo(base.x,base.y);ctx.lineTo(top.x,top.y);ctx.stroke();ctx.lineWidth=1;ctx.lineCap='butt';
            }
        }
    }
}
