 $(function () {
    var canvasList = $("canvas").filter("[data-role='drawing']");
	
	//console.log(canvasList);
    
    if(typeof parent.DETECTMOBILEBROWSER == "undefined") {
        detect();
    }
    parent.DETECT_IS_RT = parent.DETECT_IS_RT ? parent.DETECT_IS_RT : false; 
    
    $.fn.extend({
        DRAWING_INIT: function() {
            var canvas = this;
            var elm = canvas.get(0);
            var ctx = elm.getContext("2d");
            var id = canvas.attr("id");
			
			//console.log(canvas);
            
            elm.isDisable = false;

            ctx.lineJoin = "round";
            ctx.lineCap = "round";
            ctx.lineWidth = canvas.attr("data-lineWidth");
            ctx.strokeStyle = canvas.attr("data-strokeStyle");
            
            bindEvent.call(canvas);

/*
			setTimeout(function(){//저장 이미지 로드
				//loadCanvas(elm);	
			},1400);
*/
        },
        DRAWING: function() {
            startDraw.call(this);
        },
        DRAWING_ERASER: function() {
            eraserDraw.call(this);
        },
        DRAWING_DELETE: function() {
            deleteDraw.call(this);
        },
        DRAWING_STOP: function() {
            stopDraw.call(this);
        },
        DRAWING_HIDE: function() {
            hideDraw.call(this);
        },
        DRAWING_LINEWIDTH: function(lineWidth) {
            var canvas = this;
            var elm = canvas.get(0);
            var ctx = elm.getContext("2d");        
            ctx.lineWidth = lineWidth;
        },
        DRAWING_LINECOLOR: function(color) {
            var canvas = this;
            var elm = canvas.get(0);
            var ctx = elm.getContext("2d");        
            ctx.strokeStyle = color;
        },
        DRAWING_INFO: function() {
            var canvas = this;
            var elm = canvas.get(0);
            var ctx = elm.getContext("2d");   
            return {
               strokeStyle : ctx.strokeStyle,
               lineWidth : ctx.lineWidth,
               isDisable : elm.isDisable
            }   
        }
    });
    var bindEvent = function() {
        var canvas = this;
        if (parent.DETECTMOBILEBROWSER === "pc") {
            if (parent.DETECT_IS_RT) {
                canvas.css({
                    "touch-action": "none"
                });
                eventListener_drawing_RT.call(canvas);
            } else {
                eventListener.call(canvas);
            }
        } else {
            eventListener_drawing_mobile.call(canvas);
        }
    }
    var eventListener = function() {
        var canvas = this;
        canvas.on("mousedown mouseover mouseout mousemove", setupDrawPc);
    };
    var eventListener_drawing_mobile = function() {
        var canvas = this;
        canvas.on("touchstart", drawing_touchstart);
        canvas.on("touchmove", drawing_touchmove);
        canvas.on("touchend", drawing_touchend);
        canvas.on("touchcancel", drawing_touchcancel);
    };
    var eventListener_drawing_RT = function() {
        var canvas = this;
        canvas.get(0).addEventListener("pointerdown", setupDrawRT);
        canvas.get(0).addEventListener("pointermove", setupDrawRT);
        //canvas.get(0).addEventListener("pointerup", setupDrawRT);
        canvas.get(0).addEventListener("pointerover", setupDrawRT);
        canvas.get(0).addEventListener("pointerout", setupDrawRT);
    };
    var setupDrawRT = function(e) {
        var elm = this;
        if(elm.isDisable) return;
        
        var rect = elm.getBoundingClientRect();
        //var zoom = parent.ZOOMVALUE ? parent.ZOOMVALUE : 1;
		var zoom = window.scale;

        var coordinates = {
            x: Math.round((e.clientX - rect.left)*zoom),
            y: Math.round((e.clientY- rect.top)*zoom)
        };
        if(e.pointerType == 'mouse') {
            if(e.buttons != 1) {
                drawRT.isDrawing = false;
            }
        }
        if(drawRT[e.type]) {
            drawRT[e.type](elm, coordinates);
        }
    };
    var drawRT = {
        pointerdown: function(elm, coordinates) {
            elm.isDrawing = true;
            elm.isOut = false;
            var ctx = elm.getContext("2d");
            ctx.beginPath();

            ctx.moveTo(
                Math.round(coordinates.x), 
                Math.round(coordinates.y)
            );

            var pointerup = function() {
                /*
				$("body").css({
                    "-webkit-user-select": "auto",
                    "-moz-user-select": "auto",
                    "-ms-user-select": "auto",
                    "user-select": "auto"
                });
				*/
				$("body").removeAttr('style');
                drawRT["pointerup"](elm);
            }
            $("body").css({
                "-webkit-user-select": "none",
                "-moz-user-select": "none",
                "-ms-user-select": "none",
                "user-select": "none"
            });
            $("body").get(0).addEventListener("pointerup", pointerup);
        },
        pointermove: function(elm, coordinates) {
            if (elm.isDrawing && !elm.isOut) {
                var ctx = elm.getContext("2d");

                ctx.lineTo(
                    Math.round(coordinates.x), 
                    Math.round(coordinates.y)
                );

                ctx.stroke();
            }
        },
        pointerup: function(elm, coordinates) {
            elm.isDrawing = false;
            var canvas = $(elm);
            var ctx = elm.getContext("2d");
            ctx.closePath();
            ctx.save();
			//saveimg(elm);//이미지 저장
        },
        pointerout: function(elm, coordinates) {
            if (elm.isDrawing) {
                drawRT["pointermove"](elm, coordinates);
                elm.isOut = true;
            }
            var canvas = $(elm);
            var ctx = elm.getContext("2d");
            ctx.closePath();
            ctx.save();
        },
        pointerover: function(elm, coordinates) {
            if (elm.isDrawing) {
                drawRT["pointerdown"](elm, coordinates);
            }
        },
    };
    var setupDrawPc = function(e) {
        var elm = this;
        if(elm.isDisable) return;
        
        var coordinates = {
            x: Math.round(e.offsetX),
            y: Math.round(e.offsetY)
        };
        
        var type = e.type;
        
        if(e.buttons != 1) {
            draw.isDrawing = false;
        }
        if(draw[e.type]) {
            draw[e.type](elm, coordinates);
        }
    };
    var draw = {
        mousedown: function(elm, coordinates) {
            elm.isDrawing = true;
            elm.isOut = false;
            var ctx = elm.getContext("2d");
            ctx.beginPath();
            
            ctx.moveTo(
                Math.round(coordinates.x), 
                Math.round(coordinates.y)
            );
            var mouseup = function() {
                /*
				$("body").css({
                    "-webkit-user-select": "auto",
                    "-moz-user-select": "auto",
                    "-ms-user-select": "auto",
                    "user-select": "auto"
                });
				*/
				$("body").removeAttr('style');
                draw["mouseup"](elm);
            }
            $("body").css({
                "-webkit-user-select": "none",
                "-moz-user-select": "none",
                "-ms-user-select": "none",
                "user-select": "none"
            });
            $("body").on("mouseup", mouseup);
        },
        mousemove: function(elm, coordinates) {
            if (elm.isDrawing && !elm.isOut) {
                var ctx = elm.getContext("2d");

                ctx.lineTo(
                    Math.round(coordinates.x), 
                    Math.round(coordinates.y)
                );

                ctx.stroke();
            }
        },
        mouseup: function(elm, coordinates) {
            elm.isDrawing = false;
            var canvas = $(elm);
            var ctx = elm.getContext("2d");
            ctx.closePath();
            ctx.save();
			//saveimg(elm);//이미지 저장
        },
        mouseout: function(elm, coordinates) {
            //console.log("mouseout");
            if (elm.isDrawing) {
                draw["mousemove"](elm, coordinates);
                elm.isOut = true;
            }
            var canvas = $(elm);
            var ctx = elm.getContext("2d");
            ctx.closePath();
            ctx.save();
        },
        mouseover: function(elm, coordinates) {
            //console.log("mouseover");
            if (elm.isDrawing) {
                draw["mousedown"](elm, coordinates);
            }
			
        },
    };
    
    function drawing_touchstart(event) {
        var elm = this;
        if(elm.isDisable) return;
        var ctx = elm.getContext("2d");
        var touch = event.touches[0];
        var rect = elm.getBoundingClientRect();

        ctx.imageSmoothingEnabled = false;
        
        ctx.beginPath();

        //var zoom = parent.ZOOMVALUE ? parent.ZOOMVALUE : 1;
		var zoom = window.scale;

        ctx.moveTo(
            Math.round((touch.clientX - rect.left)*zoom), 
            Math.round((touch.clientY - rect.top)*zoom)
        );
        event.preventDefault();
        return false;
    }
    function drawing_touchmove(event) {
        var elm = this;
        if(elm.isDisable) return;
        var ctx = elm.getContext("2d");
        var touch = event.touches[0];

        var rect = elm.getBoundingClientRect();
        //var zoom = parent.ZOOMVALUE ? parent.ZOOMVALUE : 1;
		var zoom = window.scale;

        ctx.lineTo(
            Math.round((touch.clientX - rect.left)*zoom), 
            Math.round((touch.clientY - rect.top)*zoom)
        );

        ctx.stroke();
        event.preventDefault();
        return false;
    }
    function drawing_touchend(event) {
        var elm = this;
        if(elm.isDisable) return;
        var ctx = elm.getContext("2d");
        ctx.closePath();
        ctx.save();
		//saveimg(elm);//이미지 저장
    }
    function drawing_touchcancel(event) {
        var elm = this;
        if(elm.isDisable) return;
        var ctx = elm.getContext("2d");
        ctx.closePath();
        ctx.save();
    }
    var startDraw = function() {
		
        var canvas = this;
		
		//console.log(canvas);
		
        var elm = canvas.get(0);
        var ctx = elm.getContext("2d");        
        
        elm.isDisable = false;
        
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.globalCompositeOperation = "source-over";
        ctx.save();
        ctx.restore();

        canvas.css('visibility', 'visible');
    };
    function eraserDraw(data) {
        var canvas = this;
        var elm = canvas.get(0);
        var ctx = elm.getContext("2d");
        ctx.globalCompositeOperation  = "destination-out";
    }
    function deleteDraw() {
        var canvas = this;
        var elm = canvas.get(0);
        var ctx = elm.getContext("2d");
        
        ctx.clearRect(0, 0, elm.width, elm.height);
        ctx.beginPath();
		$(elm.nextElementSibling).val('');//input 삭제		
		//try{parent.API_ANNOTATION_INPUT_DELETE($(elm.nextElementSibling).attr('id'));}
		//catch(e) {console.log($(elm.nextElementSibling).attr('id'))};
		
        
    }
    function stopDraw() {
        var canvas = this;
        var elm = canvas.get(0);
        elm.isDisable = true;
		//console.log('stop');
    }
    function hideDraw() {
        var canvas = this;
        var elm = canvas.get(0);
        var ctx = elm.getContext("2d");
        
        canvas.css('visibility', 'hidden');
    }

    for(var i=0; i < canvasList.length; i++) {
        canvasList.eq(i).DRAWING_INIT();    
    }

	function saveimg(elm){		
		var canvas = $(elm);
        var ctx = elm.getContext("2d");		
		$(canvas[0].nextElementSibling).val(elm.toDataURL());
		//console.log($(canvas[0].nextElementSibling).val());
		//console.log(elm.toDataURL());
	}
	function loadCanvas(elm){
		var canvas = $(elm);
        var ctx = elm.getContext("2d");
		var dataURL = $(canvas[0].nextElementSibling).val(); 
		if(dataURL != ""){
			var imageObj = new Image();
			imageObj.onload = function() {
			  ctx.drawImage(this, 0, 0);
			};
			imageObj.src = dataURL;
		}
	}
	
});
function detect() {
    var ua = navigator.userAgent;

    if (/lgtelecom/i.test(ua) || /Android/i.test(ua) || /blackberry/i.test(ua) || /iPhone/i.test(ua) || /iPad/i.test(ua) || /samsung/i.test(ua) || /symbian/i.test(ua) || /sony/i.test(ua) || /SCH-/i.test(ua) || /SPH-/i.test(ua) || /nokia/i.test(ua) || /bada/i.test(ua) || /semc/i.test(ua) || /IEMobile/i.test(ua) || /Mobile/i.test(ua) || /PPC/i.test(ua) || /Windows CE/i.test(ua) || /Windows Phone/i.test(ua) || /webOS/i.test(ua) || /Opera Mini/i.test(ua) || /Opera Mobi/i.test(ua) || /POLARIS/i.test(ua) || /SonyEricsson/i.test(ua) || /symbos/i.test(ua)) {
        parent.DETECTMOBILEBROWSER = "mobile";
        var isMobile = {
            Android: function() {
                return navigator.userAgent.match(/Android/i);
            },
            BlackBerry: function() {
                return navigator.userAgent.match(/BlackBerry/i);
            },
            iOS: function() {
                return navigator.userAgent.match(/iPhone|iPad|iPod/i);
            },
            Opera: function() {
                return navigator.userAgent.match(/Opera Mini/i);
            },
            Windows: function() {
                return navigator.userAgent.match(/IEMobile/i);
            },
            any: function() {
                return isMobile.Android() || isMobile.BlackBerry() || isMobile.iOS() || isMobile.Opera() || isMobile.Windows();
            }
        };
        if (isMobile.iOS()) {
            parent.DETECTMOBILEBROWSER = "iOS";
        } else if (isMobile.Android()) {
            parent.DETECTMOBILEBROWSER = "Android";
        }
    } else {
        parent.DETECTMOBILEBROWSER = "pc";
    }
}

function startPenDraw() {
	//영역 펜 쓰기 재시작
	if(JBK.Book.zoom) $("#optionDrawing2").DRAWING();
	else $("#optionDrawing").DRAWING();
}
function stopPenDraw() {
	//영역 펜 쓰기 정지
	if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_STOP();
	else $("#optionDrawing").DRAWING_STOP();
}
function deletePenDraw() {
	//영역 펜 쓰기 영역 삭제
	if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_DELETE();
	else $("#optionDrawing").DRAWING_DELETE();
	
	$(".del").removeClass('on');
	startPenDraw();
}
function eraserPenDraw(obj) {
	//영역 펜 쓰기 영역 부분 삭제
	//$(obj).toggleClass('on');
	//if($(obj).hasClass('on')){
		
		if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_ERASER();
		else $("#optionDrawing").DRAWING_ERASER();
	//}else{
		//startPenDraw();
	//}
	
}

function hidePenDraw() {
	//영역 펜 쓰기 영역 숨기기
	if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_HIDE();
	else $("#optionDrawing").DRAWING_HIDE();
}
function changeLineWidthPenDraw(obj) {
	//var text = $("#optionDrawingLineWidth").val();
	if(!isNaN(obj)) {
		//영역 펜 쓰기 굵기 변경
		if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_LINEWIDTH(parseInt(obj));
		else $("#optionDrawing").DRAWING_LINEWIDTH(parseInt(obj));
	}
	$(".del").removeClass('on');
}
function getPenDraw() {
	//영역 펜 쓰기 정보 확인
	var info = $("#optionDrawing").DRAWING_INFO();
	if(JBK.Book.zoom) info = $("#optionDrawing2").DRAWING_INFO();
		
	var str = "색상: " + '<span style="color:'+ info.strokeStyle + '">' + info.strokeStyle + '</span>';
	str += " 굵기: " + info.lineWidth + 'px';
	
	if(JBK.Book.zoom) $("#optionDrawingInfo2").html(str);
	else $("#optionDrawingInfo").html(str);
}
function changeColorPenDraw(obj) {
	//var text = $("#optionDrawingColor").val();
	if(obj) {
		//영역 펜 쓰기 색상 변경
		if(JBK.Book.zoom) $("#optionDrawing2").DRAWING_LINECOLOR(obj);
		else $("#optionDrawing").DRAWING_LINECOLOR(obj);
	}
}


function resetCanvas() {

	var info = $("#optionDrawing").DRAWING_INFO();
	
	if(JBK.Book.zoom) {
		info = $("#optionDrawing2").DRAWING_INFO();
		
	}else{
		info = $("#optionDrawing").DRAWING_INFO();
		
	}
	
	//console.log("canvas");
};

$(function(){
	resetCanvas();
	$("#optionDrawing2").DRAWING_LINECOLOR("#f00");
	$("#optionDrawing").DRAWING_LINECOLOR("#f00");
});