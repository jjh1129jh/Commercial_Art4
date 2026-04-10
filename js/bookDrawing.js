(function ($){
	'use strict'

	var BookDrawing = function () {

		function initDrawing() {
			this.canvasEl.before('<canvas class="dummy_canvas" width="'+this.canvasEl[0].width+'" height="'+this.canvasEl[0].height+'"></canvas>');
			this.dummyCanvas = this.canvasEl.prev();
			var style = getComputedStyle(this.canvasEl[0]);
			this.dummyCanvas.css({"border-width": style["border-width"], top: style["top"], left: style["left"]});
			this.dummyCanvas.hide();

			this.canvasEl.on(touchstart, $.proxy(onTouchStart, this));
			$(window).on(touchmove+".bookdrawing", $.proxy(onTouchMove, this));
			$(window).on(touchend+".bookdrawing", $.proxy(onTouchEnd, this));
			this.canvasEl.on(touchend, $.proxy(onTouchEnd, this));
		}

		function onTouchStart ( e ) {
			var pageX = e.pageX;
			var pageY = e.pageY;

			if(e.originalEvent.changedTouches) {
				pageX = e.originalEvent.changedTouches[0].clientX;
				pageY = e.originalEvent.changedTouches[0].clientY;
			}

			var x = ((pageX - this.canvasEl.offset().left) * window.scale).toFixed(2);
			var y = ((pageY - this.canvasEl.offset().top) *window.scale).toFixed(2);
			
			this.ctx.beginPath();
			this.ctx.lineCap = this.ctx.lineJoin = "round";
			this.ctx.lineWidth = this.options.large ? this.options.strokWidth * 2 : this.options.strokWidth;
			this.ctx.strokeStyle = hexToRgba.call(this, this.options.strokColor);
			
			if(this.isEraser) {
				this.ctx.strokeStyle = "#ffffff";
				this.ctx.lineWidth = this.options.large ? 25 : 15;
				this.ctx.globalCompositeOperation = "destination-out";
			} else {
				this.ctx.globalCompositeOperation = "source-over";

				var dummyCtx = this.dummyCanvas[0].getContext("2d");
				dummyCtx.clearRect(0, 0, this.dummyCanvas[0].width, this.dummyCanvas[0].height);
				dummyCtx.beginPath();
				dataDrawing.call(this, dummyCtx);
				this.dummyCanvas.show();
			}
			
			if(this.options.large) {
				x = x / 2;
				y = y / 2;
			}

			this.drawData.push({
				lineWidth: this.options.large ?  this.ctx.lineWidth / 2 : this.ctx.lineWidth,
				strokeStyle: this.ctx.strokeStyle,
				eraser: this.isEraser,
				position: [{x: x, y: y, s: true}]
			});

			if(!this.isEraser) {
				this.clearRect();
			}

			var x = this.drawData[this.drawData.length-1].position[0].x;
			var y = this.drawData[this.drawData.length-1].position[0].y;
			if(this.options.large) {
				x = this.drawData[this.drawData.length-1].position[0].x * 2;
				y = this.drawData[this.drawData.length-1].position[0].y * 2;
			}

			this.ctx.moveTo(x, y);
			this.ctx.lineTo(x, y);
			this.ctx.stroke();
		
			this.isTouch = true;
			this.isLineOut = false;

			e.preventDefault();
			e.stopPropagation();
		}

		function onTouchMove ( e ) {
			if(this.isTouch) {
                var pageX = e.pageX;
                var pageY = e.pageY;

                if(e.originalEvent.changedTouches) {
                    pageX = e.originalEvent.changedTouches[0].clientX;
                    pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var x = ((pageX - this.canvasEl.offset().left) * window.scale).toFixed(2);
				var y = ((pageY - this.canvasEl.offset().top) * window.scale).toFixed(2);
				
                if(this.options.large) {
                    x = x / 2;
					y = y / 2;
					if(this.canvasEl.position().left == 0) {
						// [ScaleUp:0324] 그림 영역 조정
						if(
							x < 0 ||
							x > this.canvasEl[0].width / (Ebk.ScaleUp.isShow() ? 2 : 4) ||
							y < 0 ||
							y > this.canvasEl[0].height
						) {
							this.isLineOut = true;
						} else {
							if(this.isLineOut)
								this.drawData[this.drawData.length-1].position.push({x: x, y: y, s: true});
							else 	
								this.drawData[this.drawData.length-1].position.push({x: x, y: y});
							this.isLineOut = false;
						}
					} else {
						if(x < this.canvasEl[0].width / 4 || x > this.canvasEl[0].width / 2 || y < 0 || y > this.canvasEl[0].height) {
							this.isLineOut = true;
						} else {
							if(this.isLineOut)
								this.drawData[this.drawData.length-1].position.push({x: x, y: y, s: true});
							else 
								this.drawData[this.drawData.length-1].position.push({x: x, y: y});
							this.isLineOut = false;
						}
					}
				} else {
					if(x < 0 || x > this.canvasEl[0].width || y < 0 || y > this.canvasEl[0].height) {
						this.isLineOut = true;
					} else {
						if(this.isLineOut)
							this.drawData[this.drawData.length-1].position.push({x: x, y: y, s: true});
						else 
							this.drawData[this.drawData.length-1].position.push({x: x, y: y});
						this.isLineOut = false;
					}
				}
				
				
				if(!this.isEraser) {
					this.clearRect();

					for(var i=0; i<this.drawData[this.drawData.length-1].position.length; i++ ){
						var x = this.drawData[this.drawData.length-1].position[i].x;
						var y = this.drawData[this.drawData.length-1].position[i].y;
						if(this.options.large) {
							x = this.drawData[this.drawData.length-1].position[i].x * 2;
							y = this.drawData[this.drawData.length-1].position[i].y * 2;
						}
						if(this.drawData[this.drawData.length-1].position[i].start) {
							this.ctx.moveTo(x, y);
							this.ctx.lineTo(x, y);
						} else {
							this.ctx.lineTo(x, y);
						}
					}
					this.ctx.stroke();
				} else {
					if(!this.options.large) {
						this.ctx.lineTo(x, y);
					} else {
						this.ctx.lineTo(x*2, y*2);
					}
					this.ctx.stroke();
				}

                e.preventDefault();
                e.stopPropagation();
            }
		}

		function onTouchEnd ( e ) {
			if(this.isTouch) {
				this.dummyCanvas.hide();
				this.clearRect();
				dataDrawing.call(this, this.ctx);
				this.canvasEl.trigger("save", [this.drawData]);
			}
			this.isTouch = false;
			//console.log("onTouchEnd : " + this.isTouch)
		}

		function dataDrawing ( ctx ) {
			for(var i=0; i<this.drawData.length; i++) {
				ctx.beginPath();
				ctx.lineCap = ctx.lineJoin = "round";
				ctx.lineWidth = this.drawData[i].lineWidth;
				ctx.strokeStyle = this.drawData[i].strokeStyle;
				if(this.options.large) ctx.lineWidth = ctx.lineWidth * 2;

				if(this.drawData[i].eraser) {
					ctx.globalCompositeOperation = "destination-out";
				} else {
					ctx.globalCompositeOperation = "source-over";
				}

				for(var j=0; j<this.drawData[i].position.length; j++) {
					var x = this.drawData[i].position[j].x;
					var y = this.drawData[i].position[j].y;
					
					if(this.options.large) {
						x = this.drawData[i].position[j].x * 2;
						y = this.drawData[i].position[j].y * 2;
					}

					if(this.drawData[i].position[j].s) {
						ctx.moveTo(x, y);
						ctx.lineTo(x, y);
					} else {
						ctx.lineTo(x, y);
					}
				}
				ctx.stroke();
			}
			//console.log("[dataDrawing]", this.drawData.length)
		}

		function hexToRgba( hexType ) {
			var hex = hexType.replace( "#", "" ); 
			var value = hex.match( /[a-f\d]/gi ); 
			if ( value.length == 3 ) hex = value[0] + value[0] + value[1] + value[1] + value[2] + value[2]; 
			value = hex.match( /[a-f\d]{2}/gi ); 
			var r = parseInt( value[0], 16 ); 
			var g = parseInt( value[1], 16 ); 
			var b = parseInt( value[2], 16 ); 
			var rgbType = "rgba(" + r + ", " + g + ", " + b + ", " + this.options.strokAlpha + ")"; 
			// console.log("strokAlpha : " +rgbType, hexType)
			return rgbType; 
		}


		return {
			init: function ( canvasEl, options ) {
				this.canvasEl = canvasEl;
				this.options = options;
				this.ctx = canvasEl[0].getContext("2d");
				this.isTouch = false;
				this.isEraser = false;
				this.drawData = null;
				this.dummyCanvas;
				this.isLineOut = false;
				initDrawing.call(this);
			},

			start: function (data) {
				this.clear();
				this.drawData = JSON.parse(data);
				if(!this.drawData) this.drawData = [];
				dataDrawing.call(this, this.ctx);
			},

			

			move: function ( arrow ) {
				if(arrow == "left") {
					this.canvasEl.css({"left":0});
					this.dummyCanvas.css({"left":0});
				} else {
					this.canvasEl.css({"left":-1680});
					this.dummyCanvas.css({"left":-1680});
				}
			},

			strokWidth: function ( val ) {
				this.options.strokWidth = val;
			},

			strokColor: function ( val ) {
				this.options.strokColor = val;
			},

			strokAlpha: function ( val ) {
				this.options.strokAlpha = val * 0.01;
			},

			clear: function () {
				this.drawData = [];
				this.clearRect();
				this.canvasEl.trigger("save", [this.drawData]);
			},

			eraser: function ( flag ) {
				this.isEraser = flag;
			},

			historyBack: function () {
				let a = this.drawData;
				this.clear();
				a.pop();
				this.drawData = a;
				dataDrawing.call(this, this.ctx);
			},

			clearRect: function () {
				this.ctx.clearRect(0, 0, this.canvasEl[0].width, this.canvasEl[0].height);
				this.ctx.beginPath();
			}
		};

	};


	BookDrawing.DEFAULT = {
		large: false,
		strokColor: '#000000',
		strokWidth: 1,
		strokAlpha: 1
	};
	

	function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('bookDrawing');
            var options =  $.extend({}, BookDrawing.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string'){
				$this.data('bookDrawing', (data = new BookDrawing()));
				data.init($this, options);
			}
			if(typeof option == 'string'){
				data[option](params);
			}
			
        });
    }

	window.BookDrawing = BookDrawing;
    $.fn.bookDrawing = Plugin;
    $.fn.bookDrawing.Constructor = BookDrawing;

})(jQuery)