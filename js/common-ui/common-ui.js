
/** 전역  */
var isMobile = false;
if('ontouchstart' in window){
    isMobile = true;
}

var touchstart = "mousedown";
var touchmove = "mousemove";
var touchend = "mouseup";
var click = "click";

if( isMobile ) {
	touchstart = "touchstart";
	touchmove = "touchmove";
    touchend = "touchend";
}

window.scale = window.scale || 1;

if (window.NodeList && !NodeList.prototype.forEach) {// ie11 forEach 패치
    NodeList.prototype.forEach = Array.prototype.forEach;
  }

function styleToJson ( el, style ) {
    var styles = style.split(";");
    if(styles[styles.length-1].split(':').length < 2)   styles = styles.slice(0, styles.length-1);
    if(styles.length == 0){
        return {};
    }
    var json = "{ ";
    for(var i = 0; i<styles.length; i++)
    {
        var s = styles[i].split(':');
        s = [s.shift(), s.join(':')];
        var name = $.trim(s[0]);
        var val = $.trim(s[1]);
        if(val[1] == "$"){
            var v = val.replace("$", "").replace(/'/g, "");
            if(FrameWork.activity[v]){
                val = JSON.stringify(FrameWork.activity[v]);
            }
        }
        if(i < styles.length-1) {
            
            json += '"' + name +'" : ' + val.replace(/'/g, "\"") + ", ";
        } else {
            json += '"' + name +'" : ' + val.replace(/'/g, "\"") + " }";
        }
    }
    try{
        var obj = $.parseJSON(json);
    } catch(e) {
        console.error("잘못된 옵션 형식. 옵션값이 제대로 들어가 있는지 확인해주세요.", el);
    }
    return obj;
}


/*
*	Class 구현
*/
(function () {

    var initializing = false, fnTest = /xyz/.test(function () {
        xyz;
    }) ? /\b_super\b/ : /.*/;
    this.Class = function () {
    };

    Class.extend = function (prop) {

        var _super = this.prototype;
        initializing = true;
        var prototype = new this();
        initializing = false;

        for (var name in prop) {
            prototype[name] = typeof prop[name] == "function" && typeof _super[name] == "function" && fnTest.test(prop[name]) ? (function (name, fn) {
                return function () {
                    var tmp = this._super;
                    this._super = _super[name];
                    var ret = fn.apply(this, arguments);
                    this._super = tmp;
                    return ret;
                };
            })(name, prop[name]) : prop[name];
        };

        function Class() {
            if (!initializing && this.init)
                this.init.apply(this, arguments);
        };

        Class.prototype = prototype;
        Class.prototype.constructor = Class;
        Class.extend = arguments.callee;

        return Class;
	};

})();






/**
 * FrameWork
 */
(function () {
    
    FrameWork = {
        regist: function ( activity ) {
            FrameWork.isStart = false;
            FrameWork.activity = activity();
        },
        
        remove: function () {
            if(FrameWork.activity) {
                if(FrameWork.isStart) {
                    if(FrameWork.activity.destroy) FrameWork.activity.destroy();
                    $(window).trigger("framework-destroy");
                }

                destroyUI.call(this);
                clearInterval( FrameWork.timer );
                FrameWork.activity = null;
                //$(window).off("framework-before-start framework-start framework-destroy");
            }
        },

        start : function () {
            if(FrameWork.activity) {
                if(FrameWork.activity.importJS) {
                    importJs.call(this, FrameWork.activity.importJS, function () {
                        startFrameWork.call(this);
                    });
                } else {
                    startFrameWork.call(this);
                }
            } else {
                $(window).trigger("framework-before-start");

                createUI.call(this);

                var length = $(FrameWork.wrapElement+" *[data-audio-control], "+FrameWork.wrapElement+" *[data-sequence]").length;
                
                if(length > 0) {
                    $(FrameWork.wrapElement+" *[data-audio-control], "+FrameWork.wrapElement+" *[data-sequence]").each(function (){
                        $(this).on("init", function ( e ) {
                            length--;
                            if(length == 0) {
                                $(window).trigger("framework-start");    
                                FrameWork.isStart = true; 
                            }
                        });
                    });
                } else {
                    $(window).trigger("framework-start");
                    FrameWork.isStart = true;    
                }
            }
        },


    }

    FrameWork.fps = 60;
    FrameWork.activity = null;
    FrameWork.timer = null;
    FrameWork.wrapElement = "#page_std > section";
    FrameWork.rootPath = "";
    FrameWork.threeViewerPath = "../three_viewer";
    FrameWork.isStart = false;


    function createUI () {
        $(FrameWork.wrapElement+" *[data-button]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-button')); 
            $(this).button(options);
        });

        $(FrameWork.wrapElement+" *[data-tabmenu]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-tabmenu')); 
            $(this).tabmenu(options);
        });

        $(FrameWork.wrapElement+" *[data-range-slider]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-range-slider')); 
            $(this).rangeSlider(options);
        });

        $(FrameWork.wrapElement+" *[data-swiper]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-swiper')); 
            $(this).swiper(options);
        });

        $(FrameWork.wrapElement+" *[data-draggable]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-draggable')); 
            $(this).draggable(options);
        });

        $(FrameWork.wrapElement+" *[data-drawline]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-drawline')); 
            $(this).drawline(options);
        });

        $(FrameWork.wrapElement+" *[data-zoomable]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-zoomable')); 
            $(this).zoomable(options);
        });

        $(FrameWork.wrapElement+" *[data-audio-control]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-audio-control')); 
            $(this).audioControl(options);
        });

        $(FrameWork.wrapElement+" *[data-video-control]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-video-control')); 
            $(this).videoControl(options);
        });

        $(FrameWork.wrapElement+" *[data-sequence]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-sequence')); 
            $(this).sequence(options);
        });

        $(FrameWork.wrapElement+" *[data-scrollbar]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-scrollbar'));
            $(this).find(".scrollbar-con").scrollbar(options);
            $(this).data("scrollbar", $(this).find(".scroll-content").data("scrollbar"));
        });

        $(FrameWork.wrapElement+" *[data-quiz-choice]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-quiz-choice'));
            $(this).quizChoice(options);
        });

        $(FrameWork.wrapElement+" *[data-drawing]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-drawing'));
            $(this).drawing(options);
        });

        $(FrameWork.wrapElement+" *[data-three-viewer]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-three-viewer'));
            $(this).threeViewer(options);
        });

        $(FrameWork.wrapElement+" *[data-magnify]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-magnify')); 
            $(this).magnify(options);
        });

        $(FrameWork.wrapElement+" *[data-p5play]").each(function ( i ) {
            var options = styleToJson($(this)[0], $(this).attr('data-p5play')); 
            $(this).p5play(options);
        });
    }

    function destroyUI() {

        $(FrameWork.wrapElement+" *[data-button]").each(function ( i ) {
            $(this).button("destroy");
        });

        $(FrameWork.wrapElement+" *[data-tabmenu]").each(function ( i ) {
            $(this).tabmenu("destroy");
        });

        $(FrameWork.wrapElement+" *[data-range-slider]").each(function ( i ) {
            $(this).rangeSlider("destroy");
        });

        $(FrameWork.wrapElement+" *[data-swiper]").each(function ( i ) {
            $(this).swiper("destroy");
        });

        $(FrameWork.wrapElement+" *[data-draggable]").each(function ( i ) {
            $(this).draggable("destroy");
        });

        $(FrameWork.wrapElement+" *[data-drawline]").each(function ( i ) {
            $(this).drawline("destroy");
        });

        $(FrameWork.wrapElement+" *[data-zoomable]").each(function ( i ) {
            $(this).zoomable("destroy");
        });

        $(FrameWork.wrapElement+" *[data-audio-control]").each(function ( i ) {
            $(this).audioControl("destroy");
        });

        $(FrameWork.wrapElement+" *[data-video-control]").each(function ( i ) {
            $(this).videoControl("destroy");
        });

        $(FrameWork.wrapElement+" *[data-sequence]").each(function ( i ) {
            $(this).sequence("destroy");
        });

        $(FrameWork.wrapElement+" *[data-scrollbar]").each(function ( i ) {
            $(this).hide().data("scrollbar").destroy();
        });

        $(FrameWork.wrapElement+" *[data-quiz-choice]").each(function ( i ) {
            $(this).quizChoice("destroy");
        });

        $(FrameWork.wrapElement+" *[data-drawing]").each(function ( i ) {
            $(this).drawing("destroy");
        });

        $(FrameWork.wrapElement+" *[data-three-viewer]").each(function ( i ) {
            $(this).threeViewer("destroy");
        });

        $(FrameWork.wrapElement+" *[data-magnify]").each(function ( i ) {
            $(this).magnify("destroy");
        });

        $(FrameWork.wrapElement+" *[data-p5play]").each(function ( i ) {
            $(this).p5play("destroy");
        });
    }

    function importJs( scripts, callback ) {
        if(scripts.length == 0) {
            callback.call(this);
            return;
        }
        var count = scripts.length;
        // common-script.js가 늦게 불리는 경우를 대비한 안전장치 (2023.07.25)
        if(FrameWork.rootPath == "") FrameWork.rootPath = './book_'+Ui.bookcode+"/";

        for (var i=0; i< scripts.length; i++){
            var script = document.createElement("script");
            script.type = "text/javascript";
            script.src = FrameWork.rootPath + scripts[i];
            script.onload = script.onerror = function (){
                count--;
                if(count == 0) {
                    callback.call(this);
                }
            };
		    document.querySelector(FrameWork.wrapElement).appendChild(script);
        }
    }

    function startFrameWork() {
        $(window).trigger("framework-before-start");
        if(FrameWork.activity.beforeStart) FrameWork.activity.beforeStart();

        createUI.call(this);

        var length = $(FrameWork.wrapElement+" *[data-audio-control], "+FrameWork.wrapElement+" *[data-sequence]").length;
        
        if(length > 0){
            $(FrameWork.wrapElement+" *[data-audio-control], "+FrameWork.wrapElement+" *[data-sequence]").each(function (){
                $(this).on("init", function ( e ) {
                    length--;
                    if(length == 0) {
                        if(FrameWork.activity) {
                            if(FrameWork.activity.start) FrameWork.activity.start();
                            $(window).trigger("framework-start");
                            FrameWork.isStart = true;
                            if(FrameWork.activity.update) {
                                clearInterval(FrameWork.timer);
                                FrameWork.timer = setInterval(function () {
                                    FrameWork.activity.update();
                                }, 1000/FrameWork.fps);
                            }    
                        }
                    }
                });
            });
        } else {
            if(FrameWork.activity.start) FrameWork.activity.start();
            $(window).trigger("framework-start");
            FrameWork.isStart = true;
            if(FrameWork.activity.update) {
                clearInterval(FrameWork.timer);
                FrameWork.timer = setInterval(function () {
                    FrameWork.activity.update();
                }, 1000/FrameWork.fps);
            } 
        }
    }

    
})();





/**
 * BaseUI
 */
(function (){
    'use strict';

    var BaseUI = Class.extend({
        init : function (element, options) {
            this.element = element;
            this.options = options;
            this.zoom = 1;
            var owner = this;
            this.baseTimer = setTimeout(function () {
                var key = camelize(Object.keys(owner.element.data())[0]);
                if(!owner.element.attr("data-" + key)) {
                    owner.element.attr("data-" + key, "");
                }    
            });
        },

        setOption: function ( name, val ) {
            this.options[name] = val;
        },

        getOption: function ( name ) {
            return this.options[name];
        },

        updateZoom: function ( zoom ) {
            this.zoom = zoom;
        },

        destroy: function () {
            $(window).off("framework-start.ui");
            clearTimeout(this.baseTimer);
        }
    });

    window.BaseUI = BaseUI;


    function camelize(str) {
        if(!str) return;
        var result = str.replace(/[A-Z]/g, function(upp, i, st) {
            if(i==0) return upp.toLowerCase()
            else     return '-' + upp.toLowerCase()
        });
        return result;
    }
    
    $.fn.initUI = function () {
        return this.each(function (){
            var $this = $(this);
            if($this.attr('data-button')) {
                var options = styleToJson($this[0], $this.attr('button'));
                $this.button(options);
            } else if($this.attr('data-tabmenu')) {
                var options = styleToJson($this[0], $this.attr('data-tabmenu'));
                $this.tabmenu(options);
            } else if($this.attr('data-range-slider')) {
                var options = styleToJson($this[0], $this.attr('data-range-slider'));
                $this.rangeSlider(options);
            } else if($this.attr('data-swiper')) {
                var options = styleToJson($this[0], $this.attr('data-swiper'));
                $this.swiper(options);
            } else if($this.attr('data-draggable')) {
                var options = styleToJson($this[0], $this.attr('data-draggable'));
                $this.draggable(options);
            } else if($this.attr('data-drawline')) {
                var options = styleToJson($this[0], $this.attr('data-drawline'));
                $this.drawline(options);
            } else if($this.attr('data-zoomable')) {
                var options = styleToJson($this[0], $this.attr('data-zoomable'));
                $this.zoomable(options);
            } else if($this.attr('data-audio-control')) {
                var options = styleToJson($this[0], $this.attr('data-audio-control'));
                $this.audioControl(options);
            } else if($this.attr('data-video-control')) {
                var options = styleToJson($this[0], $this.attr('data-video-control'));
                $this.videoControl(options);
            } else if($this.attr('data-sequence')) {
                var options = styleToJson($this[0], $this.attr('data-sequence'));
                $this.sequence(options);
            } else if($this.attr('data-scrollbar')) {
                var options = styleToJson($this[0], $this.attr('data-scrollbar'));
                $this.scrollbarPlugin(options);
            } else if($this.attr('data-quiz-choice')) {
                var options = styleToJson($this[0], $this.attr('data-quiz-choice'));
                $this.quizChoice(options);
            } else if($this.attr('data-drawing')) {
                var options = styleToJson($this[0], $this.attr('data-drawing'));
                $this.drawing(options);
            } else if($this.attr('data-three-viewer')) {
                var options = styleToJson($this[0], $this.attr('data-three-viewer'));
                $this.threeViewer(options);
            } else if($this.attr('data-magnify')) {
                var options = styleToJson($this[0], $this.attr('data-magnify'));
                $this.magnify(options);
            } else if($this.attr('data-p5play')) {
                var options = styleToJson($this[0], $this.attr('data-p5play'));
                $this.p5play(options);
            }
        });
    };

})();




/**
 * Button
 */
(function ($){
    'use strict';

    var Button = Button || (function () {

        function initButton() {
            var owner = this;

            if(owner.options.displayTarget != "") {
                $(owner.options.displayTarget).addClass("display-target");
                $(owner.options.displayTarget)[0].timer = null;
                if(!$(owner.options.displayTarget).is(".show")) {
                    $(owner.options.displayTarget).hide();
                }
            }

            if(owner.options.audioTarget != "") {
                var audioTarget = $(owner.options.audioTarget).data("audio-button", owner.element);
                audioTarget.on("stop", function ( e ) {
                    owner.element.removeClass("playing");
                    if(owner.options.toggle) {
                        owner.element.removeClass("active");
                    }
                });
            }

            owner.element.on(touchstart, function ( e ) {
                owner.element.addClass("down");
            });

            owner.element.on(click, function ( e ) {
                owner.element.removeClass("down");

                    if(owner.options.toggle) {
                        setToggle.call(owner);
                    }

                    if(owner.options.displayTarget != "") {
                        setDisplayTarget.call(owner);
                    }

                    if(owner.options.audioTarget != "") {
                        setAudioTarget.call(owner);
                    }

            });

        }

        function setToggle () {
            var owner = this;
            if(!owner.element.is(".active")) {
                owner.element.addClass("active");
            } else {
                owner.element.removeClass("active");
            }
        }

        function setDisplayTarget () {
            var owner = this;
            var displayTarget = $(owner.options.displayTarget);
            clearTimeout(displayTarget[0].timer);

            if(!displayTarget.is(":visible")) {

                if(!owner.options.onlyHide) {

                    displayTarget.show().addClass("show");
                    if(displayTarget.is(".fs")){
                        $(FrameWork.wrapElement).addClass("fs");
                        $("#toolbar").fadeOut(600);
                    }

                    if(owner.options.hideTarget != ""){
                        if(owner.options.hideTarget == "*") {
                            $(".display-target").each(function ( i ) 
                            {
                                if($(this)[0] != displayTarget[0]) {
                                    $(this).removeClass("show").hide();
                                }
                            });
                        } else {
                            $(owner.options.hideTarget).each(function ( i ) 
                            {
                                if($(this)[0] != displayTarget[0]) {
                                    $(this).removeClass("show").hide();
                                }
                            });
                        }
                    }
                } else {
                    displayTarget.removeClass("show");
                    var duration = parseFloat(getComputedStyle(displayTarget[0])['transitionDuration']);
                    displayTarget[0].timer = setTimeout(function () {
                        displayTarget.hide();
                        if(displayTarget.is(".fs")){
                            $(FrameWork.wrapElement).removeClass("fs");
                        }
                    }, duration * 1000);
                    if(displayTarget.is(".fs")){
                        $("#toolbar").fadeIn(600);
                    }
                }
                
            } else {
                if(!owner.options.onlyShow) {
                    displayTarget.removeClass("show");
                    var duration = parseFloat(getComputedStyle(displayTarget[0])['transitionDuration']);
                    displayTarget[0].timer = setTimeout(function () {
                        displayTarget.hide();
                        if(displayTarget.is(".fs")){
                            $(FrameWork.wrapElement).removeClass("fs");
                        }
                    }, duration * 1000);
                    if(displayTarget.is(".fs")){
                        $("#toolbar").fadeIn(600);
                    }
                } else {
                    displayTarget.show().addClass("show");
                    if(displayTarget.is(".fs")){
                        $(FrameWork.wrapElement).addClass("fs");
                        $("#toolbar").fadeOut(600);
                    }
                }
            }
        }

        function setAudioTarget () {
            var owner = this;
            var audioTarget = $(owner.options.audioTarget);
            if(!owner.options.toggle) {
                audioTarget.audioControl("play");
                owner.element.addClass("playing");
                audioTarget.one("finish", function ( e ) {
                    owner.element.removeClass("playing");
                });
            } else {
                if(owner.element.is(".active")) {
                    audioTarget.audioControl("play");
                    owner.element.addClass("playing");
                    audioTarget.one("finish", function ( e ) {
                        owner.element.removeClass("playing active");
                    });
                } else {
                    audioTarget.audioControl("stop");
                    owner.element.removeClass("playing active");
                }
            }
        }

        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.touchTarget = null;
                initButton.call(this);
            },

            destroy: function () {
                this.element.off(touchstart+" "+click);
                if(this.options.audioTarget != "") {
                    $(this.options.audioTarget).off("stop");
                }
                this._super();
            }
        });
    })();

    Button.DEFAULT = {
        toggle: false,
        displayTarget: "",
        audioTarget: "",
        hideTarget:"",
        onlyShow: false,
        onlyHide: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('button');
            var options =  $.extend({}, Button.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('button', (data = new Button($this, options)));            
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Button = Button;
    $.fn.button = Plugin;
    $.fn.button.Constructor = Button;

})(jQuery);




/**
 * Tabmenu
 */
(function ($){
    'use strict';

    var Tabmenu = Tabmenu || (function () {

        function initTap() {
            var owner = this;

            if(!this.options.vote) {
                this.element.find("*[data-button]").each(function ( i ){
                    $(this).on(click, function ( e ) {
                        
                        var btn = $(this).data("button");
                        if(btn.getOption("toggle")) {
                            var tar = $(this);
                            owner.element.find("*[data-button]").each(function ( i ) {
                                if(tar[0] != $(this)[0]) {
                                    $(this).removeClass("active");
                                }
                            });
                            // setTimeout(function () {
                                if(owner.element.find("*[data-button].active").length > 0) {
                                    owner.element.trigger("change", [{idx: i + 1}]);
                                } else {
                                    owner.element.trigger("change", [{idx: 0}]);
                                }
                                
                            // });
                        } else {
                            if(!$(this).is(".active")) {
                                owner.element.find("*[data-button]").removeClass("active");
                                $(this).addClass("active");
                                // setTimeout(function () {
                                    owner.element.trigger("change", [{idx: i + 1}]);
                                // });
                            }
                        }
                    });
                });

                
            } else {
                this.element.find("*[data-button]").on(click, function ( e ) {
                    var tar = $(this);
                    owner.element.find("*[data-button]").each(function ( i ) {
                        if(tar.index() == 0) {
                            if(owner.element.find("*[data-button].active").length > 1) {
                                owner.element.find("*[data-button]").removeClass("active");
                                tar.addClass("active");
                            }
                            else {
                                if(tar.is(".active")) {
                                    owner.element.find("*[data-button]").removeClass("active");
                                } else {
                                    tar.addClass("active");
                                }
                            }
                        } else {
                            if(tar.index() >= i)
                            {
                                $(this).addClass("active");
                            } else {
                                $(this).removeClass("active");
                            }
                        }

                        // setTimeout(function () {
                            owner.element.trigger("change", [{idx: owner.element.find("*[data-button].active").length}]);
                        // });
                    });
                });
            }
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                initTap.call(this);
            },

            changeTab: function ( idx ) {
                if(idx < 1) idx = 1;
                else if(idx > this.element.find("*[data-button]").length) idx = this.element.find("*[data-button]").length;
                this.element.find("*[data-button]").eq(idx-1).trigger(click);
            },

            destroy: function () {
                this._super();
            }
        });
    })();

    Tabmenu.DEFAULT = {
        vote: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('tabmenu');
            var options =  $.extend({}, Tabmenu.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('tabmenu', (data = new Tabmenu($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Tabmenu = Tabmenu;
    $.fn.tabmenu = Plugin;
    $.fn.tabmenu.Constructor = Tabmenu;

})(jQuery);





/**
 * RangeSlider
 */
(function ($){
    'use strict';

    var RangeSlider = RangeSlider || (function () {

        function initSlider() {
            var owner = this;
            if(this.options.arrow == "left" || this.options.arrow == "right") {
                owner.element.addClass("hor");
            } else {
                owner.element.addClass("ver");
            }

            owner.element.on(touchstart, $.proxy(onTouchStart, owner));
            $(window).on(touchmove+".range", $.proxy(onTouchMove, owner));
            $(window).on(touchend+".range", $.proxy(onTouchEnd, owner));

            this.timer = setInterval(function () {
                if(owner.value != parseFloat(owner.element.attr("data-value"))) {
                    owner.value = parseFloat(owner.element.attr("data-value"));
                    var percent = (owner.value - owner.options.min) / (owner.options.max - owner.options.min);
                    if(owner.options.arrow == "left" || owner.options.arrow == "top") {
                        moveBar.call(owner, percent);
                    } else {
                        moveBar.call(owner, 1 - percent);
                    }
                }
            }, 1000/30);

            var percent = (this.value - this.options.min) / (this.options.max - this.options.min);
            if(this.options.arrow == "left" || this.options.arrow == "top") {
                moveBar.call(this, percent);
            } else {
                moveBar.call(this, 1 - percent);
            }
        }

        function onTouchStart( e ) {
            var owner = this;
            var pageX = e.pageX;
			var pageY = e.pageY;

			if(e.originalEvent.changedTouches) {
				pageX = e.originalEvent.changedTouches[0].clientX;
				pageY = e.originalEvent.changedTouches[0].clientY;
            }
            var moveX = (pageX - this.element.offset().left) * window.scale * this.zoom;
            var moveY = (pageY - this.element.offset().top) * window.scale * this.zoom;
            if(this.fullscreen) {
                moveX = (pageX - this.element.offset().left) * this.zoom;
                moveY = (pageY - this.element.offset().top) * this.zoom;
            }

            var percent;

            if(this.element.is(".hor")) {
                percent = moveX / this.element.width();
            } else if(this.element.is(".ver")) {
                percent = moveY / this.element.height();
            }

            moveBar.call(this, percent);
            setValue.call(this, percent);

            this.element.trigger("start", [this.element.attr("data-value")]);
            this.element.trigger("change", [this.element.attr("data-value")]);
            

            this.touchTarget = this.element;

            e.preventDefault();
            e.stopPropagation();
        }

        function onTouchMove( e ) {
            
            if(this.touchTarget) {
                
                var pageX = e.pageX;
                var pageY = e.pageY;
                if(!e.originalEvent) return;
                if(e.originalEvent.changedTouches)
                {
                    pageX = e.originalEvent.changedTouches[0].clientX;
                    pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var moveX = (pageX - this.element.offset().left) * window.scale * this.zoom;
                var moveY = (pageY - this.element.offset().top) * window.scale * this.zoom;
                if(this.fullscreen) {
                    moveX = (pageX - this.element.offset().left) * this.zoom;
                    moveY = (pageY - this.element.offset().top) * this.zoom;
                }
                var percent;

                if(this.element.is(".hor")) {
                    percent = moveX / this.element.width();
                } else if(this.element.is(".ver")) {
                    percent = moveY / this.element.height();
                }

                moveBar.call(this, percent);
                setValue.call(this, percent);

                this.element.trigger("change", [this.element.attr("data-value")]);

                e.preventDefault();
                e.stopPropagation();
            }
        }

        function onTouchEnd( e ) {
            if(this.touchTarget) {
                this.element.trigger("end", [this.element.attr("data-value")]);
                this.touchTarget = null;
            }
        }

        function moveBar( percent ) {

            if(percent < 0) percent = 0;
            if(percent > 1) percent = 1;
            
            percent = checkStep.call(this, percent);
            var style1 = getComputedStyle(this.element[0]);
            
            if(this.element.is(".hor")) {
                if(this.options.arrow == "left") {
                    this.element.find(".bar").css({left: percent * 100+"%", right: "auto"});
                    this.element.find(".line").css({width: percent * 100+"%"});
                } else if(this.options.arrow == "right") {
                    this.element.find(".bar").css({left: "auto", right: (1 - percent) * 100 + "%"});
                    this.element.find(".line").css({width: (1 - percent) * 100+"%"});
                    this.element.find(".line").css({left: parseInt(style1["width"]) * percent});
                }
            } else {   
                if(this.options.arrow == "top") {
                    this.element.find(".bar").css({top: percent * 100+"%", bottom: "auto"});
                    this.element.find(".line").css({height: percent * 100+"%"});
                } else if(this.options.arrow == "bottom") {
                    this.element.find(".bar").css({top: "auto", bottom: (1 - percent) * 100 + "%"});
                    this.element.find(".line").css({height: (1 - percent) * 100+"%"});
                    this.element.find(".line").css({top: parseInt(style1["height"]) * percent});
                }
            }
        }

        function setValue( percent )
        {
            if(percent < 0) percent = 0;
            if(percent > 1) percent = 1;

            percent = checkStep.call(this, percent);
            
            if(this.options.arrow == "left" || this.options.arrow == "top") {
                this.value = parseFloat(((this.options.max - this.options.min) * percent) + this.options.min).toFixed(2);
            } else {
                this.value = parseFloat(((this.options.max - this.options.min) * (1-percent)) + this.options.min).toFixed(2);
            }
            this.element.attr("data-value", this.value);
        }

        function checkStep( percent ) {
            var step = parseInt(this.options.step);
            if(step > 0) {
                var stepPercent = step / (this.options.max - this.options.min);
                var len = 1 / stepPercent;
                for(var i =0; i < len+1; i++) {
                    var half = (stepPercent * (i+1)) - (((stepPercent * (i+1)) - (stepPercent * i)) / 2);
                    if(percent < half)
                    {
                        percent = stepPercent * i;
                        break;
                    }
                }

            }
            return percent;
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.value = parseFloat(this.element.attr("data-value")) || 0;
                this.touchTarget = null;
                this.timer;
                this.fullscreen = false;
                initSlider.call(this);
            },

            destroy: function () {
                $(window).off(touchmove+".range").off(touchend+".range");
                $(FrameWork.wrapElement).off(click);
                clearInterval(this.timer);
                this._super();
            }
        });
    })();

    RangeSlider.DEFAULT = {
        arrow: "left",
        min: 0,
        max: 100,
        step: 0
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('range-slider');
            var options =  $.extend({}, RangeSlider.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('range-slider', (data = new RangeSlider($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.RangeSlider = RangeSlider;
    $.fn.rangeSlider = Plugin;
    $.fn.rangeSlider.Constructor = RangeSlider;

})(jQuery);




/**
 * Swiper
 */
(function ($){
    'use strict';

    var SwiperPlugin = SwiperPlugin || (function () {

        function initSwiper () {
            var owner = this;
            this.element.find('.swiper-wrapper').addClass('swiper-no-swiping');
            if(this.options.pagination) this.options.pagination.clickable = true;
            this.swiper = new Swiper(this.element.find(".swiper-content")[0], this.options);
            this.element.data("swiper", this.swiper);
        }
        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.swiper;
                initSwiper.call(this);
            },

            destroy: function () {
                this.element.find(".swiper-pagination-bullet").off(click);
                this.swiper.destroy();
                this._super();
            }
        });
    })();

    SwiperPlugin.DEFAULT = {
        speed: 0,
        simulateTouch: false,
        observer: true,
        observeParents: true
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('swiper-plugin');
            var options =  $.extend({}, SwiperPlugin.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('swiper-plugin', (data = new SwiperPlugin($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.SwiperPlugin = SwiperPlugin;
    $.fn.swiper = Plugin;
    $.fn.swiper.Constructor = SwiperPlugin;

})(jQuery);





/**
 * Draggable
 */
(function ($){
    'use strict';

    var Draggable = Draggable || (function () {

        function initDraggable() {
            var owner = this;

            this.element.find(".drag-item").each(function (i) {                
                if(owner.options.svg) {
                    $(this).data("idx", i+1);
                    owner.element.find(".svg-item").eq(i).data("idx", i+1).on(touchstart, $.proxy(onTouchStart, owner))
                } else {
                    $(this).data("idx", i+1).on(touchstart, $.proxy(onTouchStart, owner));                    
                }                
                var styles = getComputedStyle($(this)[0]);
                var x = parseInt(styles['left']);
                var y = parseInt(styles['top']);
                $(this).data("x", x).data("y", y).css({left:0, top:0});
                TweenMax.set($(this), {x:x,y:y});
            });

            this.element.find(".drag-area").each(function (i) {
                $(this).data("idx", i+1);
                var styles = getComputedStyle($(this)[0]);
                var x = parseInt(styles['left']);
                var y = parseInt(styles['top']);
                $(this).data("x", x).data("y", y);                
            });
            if(this.options.reDrag) this.element.addClass("redrag");

            $(window).on(touchmove+".draggable", $.proxy(onTouchMove, owner));
            $(window).on(touchend+".draggable", $.proxy(onTouchEnd, owner));
        }

        function onTouchStart( e ) {
            var pageX = e.pageX;
			var pageY = e.pageY;

			if(e.originalEvent.changedTouches) {
				pageX = e.originalEvent.changedTouches[0].clientX;
				pageY = e.originalEvent.changedTouches[0].clientY;
            }

            var target;
            if(this.options.svg) {
                target = this.element.find(".drag-item").eq($(e.currentTarget).data("idx")-1);
            } else {
                target = $(e.currentTarget);
            }
            
            if(!this.options.reDrag){
                if(!target.is(".active")) {
                    if(this.options.clone) {
                        if(!target.is(".clone")) {
                            this.touchTarget = cloneDrag.call(this, target);
                            this.touchTarget.on(touchstart, $.proxy(onTouchStart, this));                                                  
                        }else{
                            this.touchTarget = target;
                        } 	
                    } else {
                        this.touchTarget = target;
                    }
                    this.startX = (target.offset().left - this.element.offset().left - pageX) * window.scale * this.zoom;
                    this.startY = (target.offset().top - this.element.offset().top - pageY) * window.scale * this.zoom;
                    this.touchTarget.css({"z-index": 999}).addClass("down");
                    this.element.trigger("start", [parseInt(this.touchTarget.data("idx"))]);                    
                }
            } else {                
                if(this.options.clone) {
                    if(!target.is(".clone")){
                        this.touchTarget = cloneDrag.call(this, target);
                        this.touchTarget.on(touchstart, $.proxy(onTouchStart, this));                                                  
                    }else{
                        this.touchTarget = target;                                               
                    }    
                } else {                   
                    this.touchTarget = target;
                }
                this.startX = (target.offset().left - this.element.offset().left - pageX) * window.scale * this.zoom;
                this.startY = (target.offset().top - this.element.offset().top - pageY) * window.scale * this.zoom;
                this.touchTarget.css({"z-index": 999}).addClass("down");
                this.element.trigger("start", [parseInt(this.touchTarget.data("idx"))]);
            }
            
            if(!this.element.is(".start")) {
                this.element.addClass("start");
            }
            
            e.preventDefault();
			e.stopPropagation();
        }

        function onTouchMove( e ) {
            if(this.touchTarget) {
				var pageX = e.pageX;
				var pageY = e.pageY;
				if(e.originalEvent.changedTouches)
				{
					pageX = e.originalEvent.changedTouches[0].clientX;
					pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var tartetX = pageX * window.scale * this.zoom;
                var targetY = pageY * window.scale * this.zoom;
                
                TweenMax.set(this.touchTarget, {x:tartetX + this.startX , y:targetY + this.startY});

                this.touchTarget.removeClass('hit');
                
                var hitTarget = null;
                for(var i=0; i<this.element.find(".drag-area").length; i++) {
                    var dragArea = this.element.find(".drag-area").eq(i);
                    if( this.touchTarget.find(".area").objectHitTest({"object": dragArea.find(".area")}) ) {
                        hitTarget = dragArea;
                        break;
                    }
                }
                
				if(hitTarget) {
					this.touchTarget.addClass('hit')
				} else {
                    this.touchTarget.removeClass('hit')
                }

				e.preventDefault();
				e.stopPropagation();
			}
        }

        function onTouchEnd( e ) {
            var owner = this;
            if(this.touchTarget) {

                this.element.trigger("end", [parseInt(this.touchTarget.data("idx"))]);

                var hitTarget = null;
                for(var i=0; i<this.element.find(".drag-area").length; i++) {
                    var dragArea = this.element.find(".drag-area").eq(i);
                    if( this.touchTarget.find(".area").objectHitTest({"object": dragArea.find(".area")}) ) {
                        if(this.options.multi) {
                            hitTarget = dragArea;
                        } else {
                            if(this.options.userChange){
                                if(!dragArea.is(".active")){
                                    hitTarget = dragArea;
                                }else{
                                    console.log("old",dragArea.data("drag"));
                                    var oldTarget = dragArea.data("drag");
                                    
                                    oldTarget.removeClass("active");
                                    if(this.options.svg) {
                                        oldTarget.find(".svg-item").eq(this.touchTarget.data("idx")-1).removeClass("active");
                                    }
                                    TweenLite.to(oldTarget, this.options.failedSpeed, {x:oldTarget.data("x"), y:oldTarget.data("y"), ease:Cubic.easeOut, onCompleteParams:[this.touchTarget], onComplete:function ( target ) {
                                        if(owner.options.clone) {
                                            oldTarget.remove();
                                        } else {
                                            oldTarget.css({"z-index":""});
                                            
                                        }
                                    }});
                                    hitTarget = dragArea;
                                }
                            }else{
                                if(!dragArea.is(".active")) hitTarget = dragArea;  
                            }
                            //if(!dragArea.is(".active")) hitTarget = dragArea;
                            //hitTarget = dragArea;                                                        
                        }
                        break;
                    }
                }

                if( hitTarget ) {

                    if( checkDragNum.call(this, this.touchTarget, hitTarget) ) {
                        this.touchTarget.data("area", hitTarget).addClass("active").css({"z-index":""});
                        hitTarget.data("drag", this.touchTarget).addClass("active");
                        if(this.options.svg) {
                            this.element.find(".svg-item").eq(this.touchTarget.data("idx")-1).addClass("active");
                        }
                        
                        if(!this.options.free) {
                            var moveX = hitTarget.position().left * window.scale * this.zoom;
                            var moveY = hitTarget.position().top * window.scale * this.zoom;
                            TweenMax.set(this.touchTarget, {x:moveX, y:moveY});
                        }

                        if(this.options.clone) {
                            this.element.trigger("success", [hitTarget.index()+1, parseInt(this.touchTarget.data("idx"))]);
						} else {
							this.element.trigger("success", [hitTarget.index()+1, this.touchTarget.index()+1]);
						}

                        if(checkFinish.call(this)) {
                            this.element.trigger("finish");
                        }
                    } else {                        
                        if(this.options.clone) {
                            this.element.trigger("failed", [hitTarget.index()+1, parseInt(this.touchTarget.data("idx"))]);
						} else {
							this.element.trigger("failed", [hitTarget.index()+1, this.touchTarget.index()+1]);
						}

                        TweenLite.to(this.touchTarget, this.options.failedSpeed, {x:this.touchTarget.data("x"), y:this.touchTarget.data("y"), ease:Cubic.easeOut, onCompleteParams:[this.touchTarget], onComplete:function ( target ) {
                            if(owner.options.clone) {
                                target.remove();
                            } else {
                                target.css({"z-index":""});
                            }
                        }});
                        
                    }
                } else {
                    this.touchTarget.removeClass("active");
                    if(this.options.svg) {
                        this.element.find(".svg-item").eq(this.touchTarget.data("idx")-1).removeClass("active");
                    }
                    TweenLite.to(this.touchTarget, this.options.failedSpeed, {x:this.touchTarget.data("x"), y:this.touchTarget.data("y"), ease:Cubic.easeOut, onCompleteParams:[this.touchTarget], onComplete:function ( target ) {
                        if(owner.options.clone) {
                            target.remove();
                        } else {
                            this.target.data("area").removeClass("active");
							target.css({"z-index":""});
                        }
                    }});
                }
                

                this.touchTarget.removeClass("down hit");
                this.touchTarget = null;
            }
        }

        function checkDragNum ( dragItem, dragArea ) {
            if(typeof this.options.dragNum[dragArea.index()] === "number") {                
                if( dragItem.data("idx") == this.options.dragNum[dragArea.index()] ) {
                    //console.log(dragArea.index());
                    this.userAns[dragArea.index()] = true;
                    return true;
                }else{
                    this.userAns[dragArea.index()] = false;
                }                
            } else {                
                if($.inArray(dragItem.data("idx"), this.options.dragNum[dragArea.index()]) > -1) {
					return true;
				}
            }
            
            if(this.options.userChange) return true;            
            
            return false;
        }

        function checkFinish () {
            var len = 0;

            if(this.options.multi) {
                for(var i=0; i<this.options.dragNum.length; i++) {
                    if(typeof this.options.dragNum[i] === "object") {
                        for(var j=0; j<this.options.dragNum[i].length; j++) {
                            len++;
                        }
                    } else {
                        len++;
                    }
                }
            } else {
                len = this.options.dragNum.length;
            }
            
            if(this.options.customLength > 0) {
                len = this.options.customLength;
            } 

            if( this.element.find(".drag-item.active").length == len ) {
                return true;
            }

            return false;
        }

        function cloneDrag( target ) {
			var newTarget = target.clone();
			newTarget.addClass("clone");
			newTarget.data("idx", target.data("idx")).data("x", target.data("x")).data("y", target.data("y"));
			target.parent().append(newTarget);
			return newTarget;
		}

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.touchTarget = null;
                this.startX = 0;
                this.startY = 0;
                this.userAns = [];
                initDraggable.call(this);
            },

            reset: function () {
                this.element.find(".drag-item").each(function () {
                    $(this).data("area", null).removeClass("active");
                    TweenMax.set($(this), {x:$(this).data("x"), y:$(this).data("y")});
                });
                this.element.find(".drag-area").each(function ()
                {
                    $(this).data("drag", null).removeClass("active");
                });
                if(this.options.svg) {
                    this.element.find(".svg-item").removeClass("active");
                }
                this.element.find(".drag-item.clone").remove();
                this.element.removeClass("start");
            },
            okAnswer: function(callbak){//전체 정답 피드백 bool 
                var len = this.userAns.length;
                var ansCnt = 0;                
                for(var i=0; i<len; i++) {
                    if(this.userAns[i]){
                        ansCnt++;
                    }else{
                        ansCnt--;    
                    }
                }                
                console.log("test",this.userAns,len +"=="+ ansCnt);
                if(this.options.dragNum.length == len && len == ansCnt){
                    callbak(true);
                }else{
                    callbak(false);
                }
            },
            showAnswer: function () {
                var len = this.options.dragNum.length;
                if(this.options.customLength > 0) {
                    len = this.options.customLength;
                } 

                for(var i=0; i<len; i++) {
                    if(!this.options.multi) {
                        var num = this.options.dragNum[i];
                        if(typeof this.options.dragNum[i] !== "number") {
                            num = this.options.dragNum[i][0];
                        }
                        var posX = this.element.find(".drag-area").eq(i).data("x");
                        var posY = this.element.find(".drag-area").eq(i).data("y");
                        TweenMax.set(this.element.find(".drag-item").eq(num-1), {x:posX, y:posY});
                        this.element.find(".drag-item").eq(num-1).addClass("active");
                        this.element.find(".drag-area").eq(i).data("drag", this.element.find(".drag-item").eq(i));
                        this.element.find(".drag-item").eq(num-1).data("area", this.element.find(".drag-area").eq(num-1));
                    } else {
                        for(var j=0; j<this.options.dragNum[i].length; j++){
                            var num = this.options.dragNum[i][j];
                            var posX = this.element.find(".drag-area").eq(i).data("x");
                            var posY = this.element.find(".drag-area").eq(i).data("y");
                            TweenMax.set(this.element.find(".drag-item").eq(num-1), {x:posX, y:posY});
                            this.element.find(".drag-item").eq(num-1).addClass("active");
                            this.element.find(".drag-area").eq(i).data("drag", this.element.find(".drag-item").eq(i));
                            this.element.find(".drag-item").eq(num-1).data("area", this.element.find(".drag-area").eq(num-1));
                        }
                    }
                }

                if(this.options.svg) {
                    this.element.find(".svg-item").addClass("active");
                }

                this.element.addClass("start");
                this.element.trigger("finish");
            },

            updateZoom: function ( zoom ) {
                this._super( zoom );
                
            },

            destroy: function () {
                this.element.find(".drag-item").off(touchstart);
                $(window).off(touchmove+".draggable");
                $(window).off(touchend+".draggable");
                $(FrameWork.wrapElement).off(click);
                this._super();
            }
        });
    })();

    Draggable.DEFAULT = {
        dragNum: [],
        clone: false,
        multi: false,
        free: false,
        reDrag: false,
        userChange: false,
        customLength: 0,
        failedSpeed: 0.6,
        svg: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('draggable');
            var options =  $.extend({}, Draggable.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('draggable', (data = new Draggable($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Draggable = Draggable;
    $.fn.draggable = Plugin;
    $.fn.draggable.Constructor = Draggable;

})(jQuery);



/**
 * Drawline
 */
(function ($){
    'use strict';

    var Drawline = Drawline || (function () {

        function initDrawline() {
            var owner = this;
            this.paper = $('<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;top:0;left:0;width:100%;height:100%"></svg>');
            this.element.prepend(this.paper);
            if(this.options.type == "drag") {
                this.element.find(".line-item").on(touchstart, $.proxy(onTouchStart, owner));
                $(window).on(touchmove+".drawline", $.proxy(onTouchMove, owner));
                $(window).on(touchend+".drawline", $.proxy(onTouchEnd, owner));
            } else {
                this.element.find(".line-item").on(click, $.proxy(onClick, owner));
            }
        }

        function onTouchStart ( e ) {
            var target = $(e.currentTarget);
            if(!target.is(".active")) {
                this.startX = ((target.offset().left - this.element.offset().left) * window.scale * this.zoom) + (target.width()/2);
                this.startY = ((target.offset().top - this.element.offset().top) * window.scale * this.zoom) + (target.height()/2);
                this.touchTarget = target;
                this.pathTarget = createPath.call(this);
                this.element.trigger("start", [this.touchTarget.index()+1]);
                e.preventDefault();
				e.stopPropagation();
            } 
        }

        function onTouchMove ( e ) {
            if(this.touchTarget) {
                this.pageX = e.pageX;
                this.pageY = e.pageY;

                if(e.originalEvent.changedTouches) {
                    this.pageX = e.originalEvent.changedTouches[0].clientX;
                    this.pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var moveX = (this.pageX - this.element.offset().left) * window.scale * this.zoom;
                var moveY = (this.pageY - this.element.offset().top) * window.scale * this.zoom;
                this.pathTarget.attr("d", "M "+this.startX+" "+this.startY+" L "+moveX+" "+moveY);
            }
        }

        function onTouchEnd ( e ) {
            var owner = this;
            if(this.touchTarget) {
                var selector = ".line-end .line-item";
                if(this.touchTarget.parent().is(".line-end")) {
                    selector = ".line-start .line-item";
                }
                var drawTarget = null;
                this.element.find(selector).each(function ( i ) {
                    if(owner.options.userChange){
                        if(!$(this).is(".active")) {
                            if($(this).hitTestPoint( {"x":owner.pageX, "y":owner.pageY} )) {                                
                                console.log("없을때 시작");
                                var oldTarget = $(this).data("save");                                
                                console.log("class",$(this).parent(),$(this).data("idx1"),$(this).data("idx2"));
                                if(oldTarget){
                                    if($(this).parent().is(".line-start")){
                                        $(this).closest(".drawline").find(".line-start .line-item").eq($(this).data("idx1")).removeClass("active");
                                        $(this).closest(".drawline").find(".line-end .line-item").eq($(this).data("idx2")).removeClass("active");
                                    }else{
                                        $(this).closest(".drawline").find(".line-start .line-item").eq($(this).data("idx1")).removeClass("active");
                                        $(this).closest(".drawline").find(".line-end .line-item").eq($(this).data("idx2")).removeClass("active");
                                    }
                                    removePath.call(owner, $(this).data("save"));
                                }
                                drawTarget = $(this);
                                //console.log("oldTarget0",owner.paths);
                            }
                            
                        }else{
                            if($(this).hitTestPoint( {"x":owner.pageX, "y":owner.pageY} )) {
                                console.log("있을때 시작");                                
                                var oldTarget = $(this).data("save");
                                console.log("class",$(this).parent(),$(this).data("idx1"),$(this).data("idx2"));                                
                                if(oldTarget){
                                    if($(this).parent().is(".line-end")){
                                        $(this).closest(".drawline").find(".line-start .line-item").eq($(this).data("idx2")).removeClass("active");
                                        $(this).closest(".drawline").find(".line-end .line-item").eq($(this).data("idx1")).removeClass("active");
                                    }else{
                                        $(this).closest(".drawline").find(".line-start .line-item").eq($(this).data("idx1")).removeClass("active");
                                        $(this).closest(".drawline").find(".line-end .line-item").eq($(this).data("idx2")).removeClass("active");
                                    }
                                    removePath.call(owner, $(this).data("save"));
                                }
                                drawTarget = $(this);	
                            }
                            //drawTarget = $(this);	  
                        }
                    }else{
                        if(!$(this).is(".active")) {
                            if($(this).hitTestPoint( {"x":owner.pageX, "y":owner.pageY} )) {
                                drawTarget = $(this);	
                            }
                        }
                    }    
                });

                this.element.trigger("end", [this.touchTarget.index()+1]);

                if(drawTarget) {
                    if(checkAnswer.call(this, this.touchTarget, drawTarget)) {
                        var moveX = ((drawTarget.offset().left - this.element.offset().left) * window.scale * this.zoom) + (drawTarget.width()/2);
                        var moveY = ((drawTarget.offset().top - this.element.offset().top) * window.scale * this.zoom) + (drawTarget.height()/2);
                        this.pathTarget.attr("d", "M "+this.startX+" "+this.startY+" L "+moveX+" "+moveY);
                        this.touchTarget.addClass("active");
                        drawTarget.addClass("active"); 
                        //터치 시작
                        this.touchTarget.data("save",this.pathTarget).data("idx1",this.touchTarget.index()).data("idx2",drawTarget.index());
                        //터치 끝
                        drawTarget.data("save",this.pathTarget).data("idx2",this.touchTarget.index()).data("idx1",drawTarget.index());                        
                        //drawTarget.data("draw",drawTarget);

                        //console.log("index",this.touchTarget,drawTarget);
                        //console.log("index",this.touchTarget.index(),drawTarget.index());

                        if(this.touchTarget.parent().is(".line-start")) {
                            this.element.trigger("success", [this.touchTarget.index()+1, drawTarget.index()+1]);
                        } else {
                            this.element.trigger("success", [drawTarget.index()+1, this.touchTarget.index()+1]);
                        }

                    } else {
                        removePath.call(this, this.pathTarget);      
                        if(this.touchTarget.parent().is(".line-start")) {
                            this.element.trigger("failed", [this.touchTarget.index()+1, drawTarget.index()+1]);
                        } else {
                            this.element.trigger("failed", [drawTarget.index()+1, this.touchTarget.index()+1]);
                        }  
                    }
                } else {
                    removePath.call(this, this.pathTarget);
                }

                if(checkFinish.call(this)) {
                    this.element.trigger("finish");
                }

                this.pathTarget = null;
                this.touchTarget = null;
            }
        }

        function onClick ( e ) {
            var owner = this;
			var target = $(e.currentTarget);
            if(owner.options.userChange){
				//free 선긋기
				if(!target.is(".active")) {
					console.log(1);
					if(!this.checkTarget) {
						this.checkTarget = target;
						target.addClass("check");
						this.startX = ((target.offset().left - this.element.offset().left) * window.scale * this.zoom) + (target.width()/2);
						this.startY = ((target.offset().top - this.element.offset().top) * window.scale * this.zoom) + (target.height()/2);
						this.pathTarget = createPath.call(this);
					} else {
						if(this.checkTarget.parent()[0] != target.parent()[0]) {
							if(checkAnswer.call(this, this.checkTarget, target)) {
								var moveX = ((target.offset().left - this.element.offset().left) * window.scale * this.zoom) + (target.width()/2);
								var moveY = ((target.offset().top - this.element.offset().top) * window.scale * this.zoom) + (target.height()/2);
								this.pathTarget.attr("d", "M "+this.startX+" "+this.startY+" L "+moveX+" "+moveY);
								target.addClass("active");
								this.checkTarget.removeClass("check").addClass("active");
								
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("success", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("success", [target.index()+1, this.checkTarget.index()+1]);
								}
								this.checkTarget = null;
							} else {
								removePath.call(this, this.pathTarget);
								this.checkTarget.removeClass("check");
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("failed", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("failed", [target.index()+1, this.checkTarget.index()+1]);
								}
								this.checkTarget = null;  
							}
						} else {
							removePath.call(this, this.pathTarget);
							this.checkTarget.removeClass("check");
							if(this.checkTarget[0] != target[0]) {
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("failed", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("failed", [target.index()+1, this.checkTarget.index()+1]);
								}
							}
							this.checkTarget = null;
						}
						
						if(checkFinish.call(this)) {
							this.element.trigger("finish");
						}
					}
				}else{
					
					
				}
			}else{
				//정답만 선긋기
				if(!target.is(".active")) {
					if(!this.checkTarget) {
						this.checkTarget = target;
						target.addClass("check");
						this.startX = ((target.offset().left - this.element.offset().left) * window.scale * this.zoom) + (target.width()/2);
						this.startY = ((target.offset().top - this.element.offset().top) * window.scale * this.zoom) + (target.height()/2);
						this.pathTarget = createPath.call(this);
					} else {
						if(this.checkTarget.parent()[0] != target.parent()[0]) {
							if(checkAnswer.call(this, this.checkTarget, target)) {
								var moveX = ((target.offset().left - this.element.offset().left) * window.scale * this.zoom) + (target.width()/2);
								var moveY = ((target.offset().top - this.element.offset().top) * window.scale * this.zoom) + (target.height()/2);
								this.pathTarget.attr("d", "M "+this.startX+" "+this.startY+" L "+moveX+" "+moveY);
								target.addClass("active");
								this.checkTarget.removeClass("check").addClass("active");
							
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("success", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("success", [target.index()+1, this.checkTarget.index()+1]);
								}
								this.checkTarget = null;
							} else {
								removePath.call(this, this.pathTarget);
								this.checkTarget.removeClass("check");
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("failed", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("failed", [target.index()+1, this.checkTarget.index()+1]);
								}
								this.checkTarget = null;  
							}
						} else {
							removePath.call(this, this.pathTarget);
							this.checkTarget.removeClass("check");
							if(this.checkTarget[0] != target[0]) {
								if(this.checkTarget.parent().is(".line-start")) {
									this.element.trigger("failed", [this.checkTarget.index()+1, target.index()+1]);
								} else {
									this.element.trigger("failed", [target.index()+1, this.checkTarget.index()+1]);
								}
							}
							this.checkTarget = null;
						}
						
						if(checkFinish.call(this)) {
							this.element.trigger("finish");
						}
					}
				}
			}            
        }

        function createPath () {
            var path = $(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
			path.attr("stroke", this.options.strokColor).attr("stroke-width", this.options.strokWidth);
			this.paper.append(path);
			this.paths.push(path);
			return path;
        }

        function removePath ( path ) {
            var ar = new Array();
			for(var i=0; i<this.paths.length;i++) {
				if(path == this.paths[i])   path.remove();
				else                        ar.push(this.paths[i]);
			}
			this.paths = ar;
        }

        function checkAnswer (target1, target2) {
            var num1, num2,idx;
            if(target1.parent().is(".line-start")) {
                num1 = target2.index()+1;
                num2 = this.options.answer[target1.index()];
                idx = target1.index();
            } else {
                num1 = target1.index()+1;
                num2 = this.options.answer[target2.index()];
                idx = target2.index();
            }

            if(typeof num2 === "number") {
                if(num1 == num2){
                    this.userAns[idx] = true;
                    return true;
                }else{
                    this.userAns[idx] = false;
                } 
            } else {
                if($.inArray(num1, num2) > -1) return true;
            }
            if(this.options.userChange) return true; 
            return false;
        }

        function checkFinish () {
            var len = this.options.answer.length;
            
            if(this.options.customLength > 0) {
                len = this.options.customLength;
            } 
            if( this.paths.length == len ) {
                return true;
            }

            return false;
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.paper;
                this.paths = [];
                this.touchTarget = null;
                this.pathTarget = null;
                this.startX = 0;
                this.startY = 0;
                this.pageX = 0;
                this.pageY = 0;
                this.checkTarget = null;
                this.userAns = [];
                initDrawline.call(this);
            },

            reset: function () {
                this.element.find(".line-item").removeClass("check active");
                for(var i=0; i<this.paths.length; i++) {
                    this.paths[i].remove();
                }
                this.paths = [];
                this.checkTarget = null;
                this.userAns = [];
            },
            okAnswer: function(callbak){//전체 정답 피드백 bool 
                var len = this.userAns.length;
                var ansCnt = 0;                
                for(var i=0; i<len; i++) {
                    if(this.userAns[i]){
                        ansCnt++;
                    }else{
                        ansCnt--;    
                    }
                }                
                console.log("test",this.userAns,len +"=="+ ansCnt);
                if(this.options.answer.length == len && len == ansCnt){
                    callbak(true);
                }else{
                    callbak(false);
                }
            },
            showAnswer: function () {
                for(var i=0; i<this.options.answer.length; i++) {
                    var num = this.options.answer[i];
                    if(typeof num !== "number") {
                        num = this.options.answer[i][0];
                    }
                   if(num > 0) {
                        var startItem = this.element.find(".line-start .line-item").eq(i);
                        var endItem = this.element.find(".line-end .line-item").eq(num-1);
                        var sx = ((startItem.offset().left - this.element.offset().left) * window.scale * this.zoom) + (startItem.width()/2);
                        var sy = ((startItem.offset().top - this.element.offset().top) * window.scale * this.zoom) + (startItem.height()/2);
                        var ex = ((endItem.offset().left - this.element.offset().left) * window.scale * this.zoom) + (endItem.width()/2);
                        var ey = ((endItem.offset().top - this.element.offset().top) * window.scale * this.zoom) + (endItem.height()/2);
                        var path = createPath.call(this);
                        path.attr("d", "M "+sx+" "+sy+" L "+ex+" "+ey);
                        this.paths.push(path);
                   }
                }
                this.checkTarget = null;
                this.element.trigger("finish");
            },

            destroy: function () {
                this.element.find(".line-item").off(touchstart);
                $(window).off(touchmove+".drawline");
                $(window).off(touchend+".drawline");
                this._super();
            }
        });
    })();

    Drawline.DEFAULT = {
        type: "drag",
        answer: [],
        strokColor: "#000",
        strokWidth: 3,
        customLength: 0,
        userChange: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('drawline');
            var options =  $.extend({}, Drawline.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('drawline', (data = new Drawline($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Drawline = Drawline;
    $.fn.drawline = Plugin;
    $.fn.drawline.Constructor = Drawline;

})(jQuery);




/**
 * Zoomable
 */
(function ($){
    'use strict';

    var Zoomable = Zoomable || (function () {

        function initZoomable() {
            var owner = this;
            this.element.find(".zoom-target").prepend('<div class="zoom-area"></div>');
            this.element.find(".zoom-area").on(touchstart, $.proxy(onTouchStart, owner));
            if(this.options.wheel) {
                this.element.on("mousewheel", $.proxy(onMouseWheel, owner));
            }

            $(window).on(touchmove+".zoomable", $.proxy(onTouchMove, owner));
            $(window).on(touchend+".zoomable", $.proxy(onTouchEnd, owner));
            //TweenMax.set(this.element.find(".zoom-target"), {transformOrigin: "50% 50%"});
            setOrigin.call(this, (this.element.width()) /2, (this.element.height()) /2);
        }

        function onTouchStart ( e ) {
            var pageX = e.pageX;
            var pageY = e.pageY;

            this.isTouch = true;

            if(e.originalEvent.targetTouches) {

                pageX = e.originalEvent.targetTouches[0].clientX;
                pageY = e.originalEvent.targetTouches[0].clientY;

                if(this.options.pinch) {
                
                    if(e.originalEvent.targetTouches.length == 1) {
                        setPosition.call(this, pageX, pageY);
                    } else if(e.originalEvent.targetTouches.length > 1){
                        setMidPosition.call(this, e.originalEvent.targetTouches);
                    }
                } else {
                    setPosition.call(this, pageX, pageY);
                }
            } else {
                setPosition.call(this, pageX, pageY);
            }
            
            e.preventDefault();
            e.stopPropagation();
        }

        function setPosition (pageX, pageY) {
            this.touchX = (pageX - this.element.offset().left) * window.scale;
            this.touchY = (pageY - this.element.offset().top) * window.scale;
            setOrigin.call(this, this.touchX, this.touchY);
            var transform = getTransform.call(this, this.element.find(".zoom-target"));
            this.startX = parseFloat(transform.x);
            this.startY = parseFloat(transform.y);
        }

        function setMidPosition ( touches ) {
           
            var pageX1 = (touches[0].clientX - this.element.offset().left) * window.scale;
            var pageX2 = (touches[1].clientX - this.element.offset().left) * window.scale;
            var pageY1 = (touches[0].clientY - this.element.offset().top) * window.scale;
            var pageY2 = (touches[1].clientY - this.element.offset().top) * window.scale;
            var distX = pageX1- pageX2;
            var distY = pageY1- pageY2;
            var midX, midY;

            if(pageX1 > pageX2){
                midX = ((pageX1 - pageX2) / 2) + pageX2;
            } else {
                midX = ((pageX2 - pageX1) / 2) + pageX1;
            }

            if(pageY1 > pageY2){
                midY = ((pageY1 - pageY2) / 2) + pageY2;
            } else {
                midY = ((pageY2 - pageY1) / 2) + pageY1;
            }

            this.startDist = Math.sqrt(Math.abs(distX*distX) + Math.abs(distY*distY));
            this.startZoom = this.zoomScale;

            setOrigin.call(this, midX, midY);

        }

        function onTouchMove ( e ) {
            if(this.isTouch) {
                var pageX = e.pageX;
                var pageY = e.pageY;

                if(e.originalEvent.targetTouches) {
                    
                    pageX = e.originalEvent.targetTouches[0].clientX;
                    pageY = e.originalEvent.targetTouches[0].clientY;
                    
                    if(this.options.pinch) {
                        if(e.originalEvent.targetTouches.length == 1) {
                            movePosition.call(this, pageX, pageY)
                        } else {
                            pinchZoom.call(this, e.originalEvent.targetTouches);
                        }
                    } else {
                        movePosition.call(this, pageX, pageY)
                    }
                } else {
                    movePosition.call(this, pageX, pageY)
                   
                }
                e.preventDefault();
                e.stopPropagation();
            }
        }

        function movePosition( pageX, pageY) {
            var moveX = (pageX - this.element.offset().left) * window.scale;
            var moveY = (pageY - this.element.offset().top) * window.scale;
            var targetX = this.startX + (moveX - this.touchX);
            var targetY = this.startY + (moveY - this.touchY);
            TweenMax.set(this.element.find(".zoom-target"), {x:targetX, y:targetY});
            setMinMax.call(this);
        }

        function pinchZoom ( touches ) {
            var pageX1 = (touches[0].clientX - this.element.offset().left) * window.scale;
            var pageX2 = (touches[1].clientX - this.element.offset().left) * window.scale;
            var pageY1 = (touches[0].clientY - this.element.offset().top) * window.scale;
            var pageY2 = (touches[1].clientY - this.element.offset().top) * window.scale;
            var distX = pageX1- pageX2;
            var distY = pageY1- pageY2;
            var distance = Math.sqrt(Math.abs(distX*distX) + Math.abs(distY*distY));
            var scale = (this.startZoom * 100) + (distance - this.startDist);
            if(scale <= 100){
                scale = 100;
                this.startZoom = scale * 0.01;
                this.startDist = distance;
            }
            if(scale >= this.options.max){
                scale = this.options.max;
                this.startZoom = scale * 0.01;
                this.startDist = distance;
            }
            this.zoomTo(scale, 0, true);
        }

        function onTouchEnd ( e ) {
            if(e.originalEvent.targetTouches) {
                if(this.options.pinch) {
                    if(e.originalEvent.targetTouches.length == 0) {
                        this.isTouch = false;
                    } else if(e.originalEvent.targetTouches.length == 1) {
                        var pageX = e.originalEvent.targetTouches[0].clientX;
                        var pageY = e.originalEvent.targetTouches[0].clientY;
                        setPosition.call(this, pageX, pageY);
                    }
                } else {
                    this.isTouch = false;
                }
            } else {
                this.isTouch = false;
            }
        }

        
        function setMinMax() {
            var zoomTransform = getTransform.call(this, this.element.find(".zoom-target"));
            var width = (parseFloat((this.element.find(".zoom-target").width() * this.zoomScale)) - this.element.find(".zoom-target").width());
            var height = (parseFloat((this.element.find(".zoom-target").height() * this.zoomScale)) - this.element.find(".zoom-target").height());
            var width2 = this.element.find(".zoom-target").width() - this.element.width();
            var height2 = this.element.find(".zoom-target").height() - this.element.height();
            if(zoomTransform.x > 0) {
                var ox = (1 - this.originX) /2;
                if(width * ox < zoomTransform.x) {
                    TweenMax.set(this.element.find(".zoom-target"), {x: width * ox});
                } 
            } else if(zoomTransform.x < 0) {
                var ox = (1 + this.originX) /2;
                if((-width * ox)-width2 > zoomTransform.x) {
                    TweenMax.set(this.element.find(".zoom-target"), {x:(-width * ox)-width2});
                } 
            }
            
            if(zoomTransform.y > 0) {
                var oy = (1 - this.originY) /2;
                if(height * oy < zoomTransform.y) {
                    TweenMax.set(this.element.find(".zoom-target"), {y: height * oy});
                } 
            } else if(zoomTransform.y < 0) {
                var oy = (1 + this.originY) /2;
                if((-height * oy)-height2 > zoomTransform.y) {
                    TweenMax.set(this.element.find(".zoom-target"), {y:(-height * oy)-height2});
                } 
            }
        }

        function setOrigin(centerX, centerY){
            var width = ((parseFloat((this.element.find(".zoom-target").width() * this.zoomScale)) - this.element.find(".zoom-target").width()) /2) + (this.element.find(".zoom-target").width()/2);
            var height = ((parseFloat((this.element.find(".zoom-target").height() * this.zoomScale)) - this.element.find(".zoom-target").height()) /2) + (this.element.find(".zoom-target").height()/2);
            
            
            var posX = this.element.find(".zoom-target").position().left;
            var posY = this.element.find(".zoom-target").position().top;

            var oldOriginX = this.originX;
            var oldOriginY = this.originY;

            this.originX = -(centerX - width - posX) / width;
            this.originY = -(centerY - height - posY) / height;
            console.log(this.originX, this.originY);


            width = ((parseFloat((this.element.find(".zoom-target").width() * this.zoomScale)) - this.element.find(".zoom-target").width()) /2);
            height = ((parseFloat((this.element.find(".zoom-target").height() * this.zoomScale)) - this.element.find(".zoom-target").height()) /2);

            var zoomTransform = getTransform.call(this, this.element.find(".zoom-target"));

            TweenMax.set(this.element.find(".zoom-target"), {x:zoomTransform.x+(width * (oldOriginX - this.originX)), y:zoomTransform.y+(height * (oldOriginY - this.originY))});

            var ox = (1 - this.originX) /2;
            var oy = (1 - this.originY) /2;
            TweenMax.set(this.element.find(".zoom-target"), {transformOrigin: (ox*100)+"% "+ (oy*100)+"%", scaleX:this.zoomScale, scaleY: this.zoomScale});
        }

        function onMouseWheel( e ) {
            var scale;
            if(event.deltaY < 0) {
                scale = (this.zoomValue * 100) + 10;
            } else {
                scale = (this.zoomValue * 100) - 10;
            }
            if(scale <= 100) scale = 100;
            if(scale >= this.options.max) scale = this.options.max;

            var x = (e.pageX - this.element.offset().left) * window.scale;
            var y = (e.pageY - this.element.offset().top) * window.scale;
            setOrigin.call(this, x, y);
            
            this.zoomTo(scale, 0.4, true);

            e.preventDefault();
            e.stopPropagation();
        }

        function getTransform ( target ) {
            var x = 0; 
            var y = 0;
            var transform = target[0]._gsTransform || target[0]._gsap;
            if(transform) {
                x = parseFloat(transform.x);
                y = parseFloat(transform.y);
            }
            return {x: x, y: y};
        }

        function setZoomChildren () {
            var owner = this;
            this.element.find("*[data-draggable]").each(function ( i ) {
                var ui = $(this).data("draggable");
                ui.updateZoom(1/owner.zoomValue );
            });
            this.element.find("*[data-range-slider]").each(function ( i ) {
                var ui = $(this).data("range-slider");
                ui.updateZoom(1/owner.zoomValue );
            });
            this.element.find("*[data-drawline]").each(function ( i ) {
                var ui = $(this).data("drawline");
                ui.updateZoom(1/owner.zoomValue );
            });
        }
        
        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);  
                this.zoomScale = 1;
                this.zoomValue = 1;
                this.startX = 0;
                this.startY = 0;
                this.touchX = 0;
                this.touchY = 0;
                this.originX = 0;
                this.originY = 0;
                this.startDist = 0;
                this.startZoom = 1;
                this.isTouch = false;
                initZoomable.call(this);
            },

            zoomIn: function () {
                var maxIdx = Math.ceil((this.options.max - 100) / this.options.step);
                var zoomIdx = maxIdx;
                for(var i=0; i<maxIdx; i++) {
                    if(parseInt((this.zoomValue * 100) - 100) < this.options.step * i) {
                        zoomIdx = i;
                        break;
                    }
                }
                
                if(zoomIdx <= maxIdx) {
                    var scale =  this.options.step * zoomIdx + 100;
                    if(scale >= this.options.max) scale = this.options.max;
                    this.zoomTo(scale, 0.6);
                }
            },

            zoomOut: function () {
                var maxIdx = Math.ceil((this.options.max - 100) / this.options.step);
                var zoomIdx = 0;
                for(var i=maxIdx-1; i>0; i--) {
                    if(parseInt((this.zoomValue * 100) - 100) > this.options.step * i) {
                        zoomIdx = i;
                        break;
                    }
                }

                if(zoomIdx >= 0) {
                    var scale =  this.options.step * zoomIdx + 100;
                    if(scale <= 100) scale = 100;
                    this.zoomTo(scale, 0.6);
                    
                }
            },

            zoomTo: function ( value, speed, noCenter ) {

                if(value*0.01 ==  this.zoomScale) return;

                var owner = this;
                speed = speed || 0;

                if(!noCenter) {
                    setOrigin.call(this, (this.element.width()) /2, (this.element.height()) /2);
                }

                var zoomType = "in";
                if(value * 0.01 < this.zoomScale) {
                    zoomType = "out";
                }

                TweenMax.killTweensOf(this);       

                TweenMax.to(this, speed, {zoomScale:value * 0.01, ease:Cubic.easeOut, onUpdate:function (){
                    
                    TweenMax.set(owner.element.find(".zoom-target"), {scaleX:owner.zoomScale, scaleY: owner.zoomScale});
                    if(zoomType == "out") {
                        setMinMax.call(owner);
                    }
                    owner.element.trigger("change", [owner.zoomScale * 100]);
                }});
                
                this.zoomValue = value * 0.01;
                
                setZoomChildren.call( this );
            },
            
            destroy: function () {
                this.element.off("mousewheel");
                this.element.find(".zoom-area").off(touchstart);
                $(window).off(touchmove+".zoomable");
                $(window).off(touchend+".zoomable");
                this._super();
            }
        });
    })();

    Zoomable.DEFAULT = {
        max: 200,
        step: 20,
        wheel: true,
        pinch: true
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('zoomable');
            var options =  $.extend({}, Zoomable.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('zoomable', (data = new Zoomable($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

    window.Zoomable = Zoomable;
    $.fn.zoomable = Plugin;
    $.fn.zoomable.Constructor = Zoomable;

})(jQuery);




/**
 * AudioControl
 */
(function ($){
    'use strict';


    var AudioControl = AudioControl || (function () {

        function initAudio() {
            var owner = this;
            if(this.options.useRootPath){
				this.audio = $("<audio><source preload='metadata' src='" + FrameWork.rootPath + this.options.src + "' type='audio/mpeg' /></audio>")[0];
            }else{
				this.audio = $("<audio><source preload='metadata' src='" + this.options.src + "' type='audio/mpeg' /></audio>")[0];
			}
			this.audio.volume = this.options.volume;
            this.element.prepend($(this.audio));
            this.audio.load();
            $(this.audio).one("loadedmetadata", function ( e ) {
                setTimeText.call(owner);
            });

            $(this.audio).one("canplaythrough error", function ( e ) {
                owner.element.trigger("init");
                $(this.audio).off("canplaythrough error").find("source").off("error");
            });

            $(this.audio).find("source").one("error", function ( e ){
                owner.element.trigger("init");
                $(this.audio).off("canplaythrough error").find("source").off("error");
            });

            

            $(window).one("framework-start.ui", function (){
                if(owner.options.autoplay) owner.play();
            });
            
            if(this.options.player)     setPlayer.call(this);
        }

        function setPlayer() {
            var owner = this;
            this.element.find(".pause-btn").hide();
            this.element.find(".play-btn").on(click, function ( e ) {
                owner.play();
            });

            this.element.find(".pause-btn").on(click, function ( e ) {
                owner.pause();
            });

            this.element.find(".stop-btn").on(click, function ( e ) {
                owner.stop();
            });

            this.element.find(".progress").on(touchstart, function ( e ) {
                clearInterval(owner.timer);
                owner.audio.pause();
                owner.audio.currentTime = owner.audio.duration * parseFloat($(this).attr("data-value"));
                $(window).one(touchend, function ( e ) {
                    owner.play();
                });
            });

            this.element.find(".progress").on("change", function ( e, value ) {
                owner.audio.currentTime = owner.audio.duration * parseFloat($(this).attr("data-value"));
                setTimeText.call(owner);
            });
        }


        function onUpdate () {
            if(this.audio.currentTime >= this.audio.duration) {
                this.audio.pause();
                this.audio.currentTime = 0;
                this.element.trigger("update", [this.audio.duration, this.audio.duration, 1]);
                this.element.trigger("finish");
                
				if(this.options.loop) {
					this.audio.play();	
				}
				else {
                    if(this.options.player) {
                        if(this.element.find(".pause-btn").length > 0) {
                            this.element.find(".play-btn").show();
                            this.element.find(".pause-btn").hide();
                        }
                        this.element.find(".progress").attr("data-value", 0);
                    }
                    this.element.removeClass("playing");
					clearInterval(this.timer);
				}
			}
			else
			{
                var percent = this.audio.currentTime/this.audio.duration;
                this.element.trigger("update", [this.audio.currentTime, this.audio.duration, percent]);
                if(this.options.player) {
                    this.element.find(".progress").attr("data-value", percent);
                }
            }
            if(this.step < this.options.section.length) {//sectionaudio추가

                var urlPrams = getUrlPrams();
                if ( urlPrams.timestamp !== 'false' ) {
                    console.log(this.audio.currentTime,formatToSecond (this.options.section[this.step]),this.options.section[this.step]);
                }

                if(this.audio.currentTime >= formatToSecond (this.options.section[this.step])) {
                    this.step++;
                    this.element.trigger("section", [this.step]);
                    if(this.options.sectionPause) this.pause();
                }
            }
            setTimeText.call(this);
        }

        function setTimeText() {
            var curmins = Math.floor(this.audio.currentTime / 60);
            var cursecs = Math.floor(this.audio.currentTime - curmins * 60);
            var durmins = Math.floor(this.audio.duration / 60);
            var dursecs = Math.floor(this.audio.duration - durmins * 60);

            if(cursecs < 10) cursecs = '0' + cursecs;
            if(dursecs < 10) dursecs = '0' + dursecs;
            if(curmins < 10) curmins = '0' + curmins;
            if(durmins < 10) durmins = '0' + durmins;

            this.element.find(".start-time").text(curmins+":"+cursecs);
            this.element.find(".end-time").text(durmins+":"+dursecs);
        }
        
        function formatToSecond ( time ) {//sectionaudio추가
            var ar = time.split(":");
            var h = parseFloat(ar[0]);
            var m = parseFloat(ar[1]);
            var s = parseFloat(ar[2]);
            var hs = h * 60 * 60;
            var ms = m * 60;
            return hs + ms + s;
        }

        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.audio;
                this.timer;
                this.startTimer;
                this.step = 0;//sectionaudio추가
                initAudio.call(this);
            },

            play: function () {
                var owner = this;
                if(this.audio.paused) {
                    if(this.options.beforeStop != "") {
                        if(this.options.beforeStop == "*") {
                            $("*[data-video-control]").videoControl("pause");
                            $("*[data-audio-control]").each(function ( e ) {
                                if($(this).data("audio-button")) {
                                    $(this).data("audio-button").removeClass("playing");
                                }
                                if($(this)[0] != owner.element[0]) {
                                    $(this).audioControl("stop");
                                }
                            });
                        } else {
                            $(this.options.beforeStop).videoControl("pause");
                            $(this.options.beforeStop).audioControl("stop");
                            $(this.options.beforeStop).each(function ( e ) {
                                if($(this).data("audio-button")) {
                                    $(this).data("audio-button").removeClass("playing");
                                }
                            });
                        }
                    }
                    

                    var playPromise = this.audio.play();
					if (playPromise !== undefined) {
						playPromise.then(function(){}).catch(function (error){
                            
                        });
                    }
                    this.element.addClass("playing");
                    this.timer = setInterval($.proxy(onUpdate, this), 1000/30);
                    if(this.options.player && this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").hide();
                        this.element.find(".pause-btn").show();
                    }

					onUpdate.call(this);
                }
            },

            pause: function () {
                if(this.options.ignoreStop) return;
                if(!this.audio.paused) {
                    this.audio.pause();
                    this.element.removeClass("playing");
                    clearInterval(this.timer);
                    clearTimeout(this.startTimer);
                    if(this.options.player && this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").show();
                        this.element.find(".pause-btn").hide();
                    }
                }
            },

            stop: function () {
                if(this.options.ignoreStop) return;
                this.audio.pause();
                this.step = 0;//sectionaudio추가
                clearInterval(this.timer);
                clearTimeout(this.startTimer);
                try{
                    this.audio.currentTime = 0;
                } catch( e ) {}
                this.element.removeClass("playing");
                this.element.find(".progress").attr("data-value", 0);

                if(this.options.player) {
                    if(this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").show();
                        this.element.find(".pause-btn").hide();
                    }
                    this.element.find(".progress .bar").css({left: "0%"});
                    this.element.find(".progress .line").css({width: "0%"});            
                    setTimeText.call(this);
                }

                this.element.trigger("stop");
            },

            seek: function ( time ) {
                //this.audio.currentTime = time;
                var _this = this;
                try{this.audio.currentTime = time;}
                catch(e){                    
                    setTimeout(function () {
                        _this.audio.currentTime = time;
                    }, 500);
                }
                if(this.options.section.length > 0) {//sectionaudio추가
                    if(formatToSecond(this.options.section[this.options.section.length-1]) <= time)
                    {
                        this.step = this.options.section.length;
                    }
                    else {
                        for(var i=0; i<this.options.section.length; i++) {
                            if(formatToSecond(this.options.section[i]) > time){
                                this.step = i;
                                break;
                            }
                        }
                    }
                }


                onUpdate.call(this);
            },

            volume: function ( vol ) {
                this.audio.volume = vol;
            },

            destroy: function () {
                this.stop();
                $(this.audio).off("loadedmetadata canplaythrough error");
                $(this.audio).find("source").off("error");
                clearInterval(this.timer);
                clearTimeout(this.startTimer);
                this.timer = null;
                this._super();
            }
        });
    })();

    AudioControl.DEFAULT = {
        src: "", 
        player: false,
        autoplay: false, 
        loop: false,
        volume: 1,
        beforeStop: "",
        section: [],//sectionaudio추가
        sectionPause:false,//sectionaudio추가
        ignoreStop: false,
		useRootPath: true
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('audio-control');
            var options =  $.extend({}, AudioControl.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('audio-control', (data = new AudioControl($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.AudioControl = AudioControl;
    $.fn.audioControl = Plugin;
    $.fn.audioControl.Constructor = AudioControl;

})(jQuery);




/**
 * VideoControl
 */
(function ($){
    'use strict';


    var VideoControl = VideoControl || (function () {

        function initVideo() {
            var owner = this;
            if(this.options.useRootPath){
                this.video = $('<video webkit-playsinline="true" playsinline="true" preload="none"><source src="'+FrameWork.rootPath + this.options.src+ '" type="video/mp4"></video>')[0];
            } else {
                this.video = $('<video webkit-playsinline="true" playsinline="true" preload="none"><source src="'+this.options.src+ '" type="video/mp4"></video>')[0];
            }

            this.video.volume = 1;
            if(window.sessionStorage && this.options.player) {
                if( sessionStorage.getItem("volume") ){
                    this.video.volume = parseFloat(sessionStorage.getItem("volume"));
                    this.saveVolum = this.video.volume;
                }
            }

            this.element.prepend($(this.video));
            
            $(this.video).attr("title", this.options.title);
            
            if(this.options.poster) {
                if(this.options.useRootPath){
					$(this.video).attr("poster", FrameWork.rootPath + this.options.poster);
					this.element.find(".poster").css({"background-image": "url('" + FrameWork.rootPath + this.options.poster + "')"});
				} else {
					$(this.video).attr("poster", this.options.poster);
					this.element.find(".poster").css({"background-image": "url('" + this.options.poster + "')"});
				}
            }

            this.muted ( this.options.muted );
            

            if(this.options.player)  setPlayer.call(this);

            setControlShowHide.call( this );

            setJump.call(this);

            this.video.load();

            if(isMobile) {
                this.element.addClass("mobile");
            }

            $(this.video).one("loadedmetadata", function ( e ) {
                setTimeText.call(owner);
            });

            $(this.video).one("canplaythrough error", function ( e ) {
                owner.element.trigger("init");
                $(this.video).off("canplaythrough error").find("source").off("error");
            });

            $(this.video).find("source").one("error", function ( e ){
                owner.element.trigger("init");
                $(this.video).off("canplaythrough error").find("source").off("error");
            });

            $(window).one("framework-start.ui", function (){
                owner.startTimer = setTimeout(function (){
                    if(owner.options.autoplay) owner.play();
                });

                if(owner.element.find(".start-btn").length > 0) {
                    setTimeout(function (){
                        var size = owner.element.height() / 947;
                        if(size > 1) size = 1;
                        owner.element.find(".start-btn").append('<span></span>');
                        TweenMax.set(owner.element.find(".start-btn > span"), {scaleX:size, scaleY:size});
                        if(!isMobile) {
                            owner.element.find(".start-btn").on(click, function ( e ) {
                                if(!owner.element.is(".playing")) {
                                    owner.play();
                                } else {
                                    owner.pause();
                                }
                            });
                        } else {
                            owner.element.find(".start-btn > span").on(click, function ( e ) {
                                if(!owner.element.is(".playing")) {
                                    owner.play();
                                } else {
                                    owner.pause();
                                }
                            });
                        }

                        $(FrameWork.wrapElement).on(click+".video-control", function ( e ){
                            if(owner.element.height() > 0) {
                                var size = owner.element.height() / 947;
                                if(size > 1) size = 1;
                                TweenMax.set(owner.element.find(".start-btn > span"), {scaleX:size, scaleY:size});
                            }
                        });
                    });
                }
            });

        }
        

        function setPlayer() {
            var owner = this;

            this.element.find(".pause-btn").text("").hide();

            

            this.element.find(".play-btn").text("").on(click, function ( e ) {
                owner.play();
            });

            this.element.find(".pause-btn").text("").on(click, function ( e ) {
                owner.pause();
            });

            this.element.find(".stop-btn").text("").on(click, function ( e ) {
                owner.stop();
            });

            this.element.find(".progress").on("start", function ( e ) {
                if(owner.element.find(".poster").is(":visible")) {
                    owner.element.find(".poster").hide();
                }
                TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:0});
                clearInterval(owner.timer);
                owner.video.pause();
                try{
                    owner.video.currentTime = owner.video.duration * parseFloat($(this).attr("data-value"));
                } catch( e ){}
                $(window).one(touchend, function ( e ) {
                    owner.play();
                });
            });

            this.element.find(".progress").on("change", function ( e, value ) {
                try{
                    if(value > 0.995) value = 0.995;
                    owner.video.currentTime = owner.video.duration * value;
                } catch( e ) {}
                setTimeText.call(owner);
                setCaption.call(owner);
                TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:0});
            });
            
            if(this.video.volume == 0 || this.video.muted) {
                this.element.find(".volume-btn").removeClass("active");
            } else {
                this.element.find(".volume-btn").addClass("active");
            }

            this.element.find(".volume-btn").text("").on(click, function () {
                if(!$(this).is(".active")) {
                    owner.muted(true);
                    owner.element.find(".volume-progress").off("change").attr("data-value", 0).on("change", $.proxy(volumeChange, owner));
                } else {
                    owner.muted(false);
                    if(owner.video.volume == 0) owner.video.volume = owner.saveVolum;
                    owner.element.find(".volume-progress").attr("data-value", owner.video.volume).on("change", $.proxy(volumeChange, owner));
                }
            });

            this.element.find(".volume-progress").attr("data-value", this.video.volume)
            .on("start", function () {
                owner.saveVolum = owner.video.volume;
                if(owner.element.is(".muted"))  owner.muted(false);
            })
            .on("change", $.proxy(volumeChange, owner));

            this.element.find(".caption-btn").text("").on(click, function ( e ) {
                if(!owner.element.find(".caption").is(":visible")) {
                    owner.element.find(".caption").show();
                } else {
                    owner.element.find(".caption").hide();
                }
            });

            this.element.find(".fullscreen-btn").text("").on(click, function ( e ) {
                owner.fullscreen();
            });
        }



        function volumeChange ( e, value ) {
            if(value == 0) {
                if(this.element.find(".volume-btn").is(".active")) {
                    this.element.find(".volume-btn").removeClass("active");
                    this.element.addClass("muted");
                }
            } else {
                if(!this.element.find(".volume-btn").is(".active")) {
                    this.element.find(".volume-btn").addClass("active");
                    this.element.removeClass("muted");
                }
            }
            this.volume(value);
        }

        function setJump() {
            var owner = this;
            this.element.find(".jump-btn").on(click, function ( e ) {
                var time = formatToSecond($(this).data("time"));
                owner.play();
                try{
                    owner.video.currentTime = time;
                } catch( e ) {
                    setTimeout(function () {
                        owner.video.currentTime = time;
                    }, 500);
                }
            });
        }


        function onUpdate () {
            if(this.video.currentTime >= this.video.duration) {
                this.video.pause();
                if(!this.options.lastStop && !this.options.loop)  this.video.currentTime = 0;this.element.find(".poster").show();
                this.element.trigger("update", [this.video.duration, this.video.duration, 1]);
                this.element.trigger("finish");
                
				if(this.options.loop) {
					this.video.play();	
				}
				else {
                    if(this.options.player) {
                        if(this.element.find(".pause-btn").length > 0) {
                            this.element.find(".play-btn").show();
                            this.element.find(".pause-btn").hide();
                        }
                        this.element.find(".progress").attr("data-value", 0);
                    }
                    this.element.removeClass("playing");
					clearInterval(this.timer);
                }

                TweenMax.killTweensOf(this.element.find(".start-btn"));
                TweenMax.set(this.element.find(".start-btn"), {opacity:1});
                if(this.options.player){
                    TweenMax.killTweensOf(this.element.find(".player-wrap"));
                    TweenMax.killTweensOf(this.element.find(".caption"));
                    TweenMax.to(this.element.find(".player-wrap"), 0.5, {y:0, ease:Cubic.easeOut});
                    TweenMax.to(this.element.find(".caption"), 0.5, {y:0, ease:Cubic.easeOut});
                }
                this.element.removeClass("hide");
			}
			else
			{
                var percent = this.video.currentTime/this.video.duration;
                if(this.options.player) {
                    this.element.find(".progress").attr("data-value", percent);
                }
                this.element.trigger("update", [this.video.currentTime, this.video.duration, percent]);
            }

            
            if(this.step < this.options.section.length) {
                if(this.video.currentTime >= formatToSecond (this.options.section[this.step])) {
                    this.step++;
                    this.element.trigger("section", [this.step]);
                    if(this.options.sectionPause) this.pause();//sectionPause 추가
                }
            }

            setTimeText.call(this);
            setCaption.call(this);
        }

        function setTimeText() {
            var curmins = Math.floor(this.video.currentTime / 60);
            var cursecs = Math.floor(this.video.currentTime - curmins * 60);
            var durmins = Math.floor(this.video.duration / 60);
            var dursecs = Math.floor(this.video.duration - durmins * 60);

            if(cursecs < 10) cursecs = '0' + cursecs;
            if(dursecs < 10) dursecs = '0' + dursecs;
            if(curmins < 10) curmins = '0' + curmins;
            if(durmins < 10) durmins = '0' + durmins;

            this.element.find(".start-time").text(curmins+":"+cursecs);
            this.element.find(".end-time").text(durmins+":"+dursecs);
        }

        

        function setCaption () {
            if(this.options.caption.length > 0 && this.element.find(".caption").is(":visible")) {
                var text = "";
                for(var i=0; i < this.options.caption.length; i++) {
                    var start = formatToSecond(this.options.caption[i].start);
                    var end = formatToSecond(this.options.caption[i].end);
                    if(start <= this.video.currentTime && end > this.video.currentTime) {
                        text = this.options.caption[i].text;
                        break;
                    }
                }

                if(this.element.find(".caption-text").text() != text){
                    TweenMax.set(this.element.find(".caption"), {x:0.001});
                    TweenMax.set(this.element.find(".caption"), {delay:0.001, x:0});
                }

                this.element.find(".caption-text").html(text);
            }
        }


        function formatToSecond ( time ) {
            var ar = time.split(":");
            var h = parseFloat(ar[0]);
            var m = parseFloat(ar[1]);
            var s = parseFloat(ar[2]);
            var hs = h * 60 * 60;
            var ms = m * 60;
            return hs + ms + s;
        }


        function setControlShowHide (){
            var owner = this;
            var videoEnter = false;
            if(!isMobile) {
                if(owner.options.player) {
                    owner.element.find(".video-player").on("mouseenter", function ( e ) {
                        videoEnter = true;
                        owner.element.trigger(touchmove);
                    });
                    owner.element.find(".video-player").on("mouseleave", function ( e ) {
                        videoEnter = false;
                        owner.element.trigger(touchmove);
                    });
                }

                this.element.on(touchmove, function ( e ) {
                    if(owner.element.is(".playing") && videoEnter == false) {
                        TweenMax.killTweensOf(owner.element.find(".start-btn"));
                        TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:1, onComplete: function (){
                            setTimeout(function () {
                                TweenMax.to(owner.element.find(".start-btn"), 0.3, {opacity:0});
                            }, 1000);
                        }});
                        if(owner.options.player) {
                            TweenMax.killTweensOf(owner.element.find(".player-wrap"));
                            TweenMax.killTweensOf(owner.element.find(".caption"));
                            TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y:0, ease:Cubic.easeOut, onComplete: function (){
                                setTimeout(function () {
                                    TweenMax.to(owner.element.find(".player-wrap"), 0.4, {y: owner.element.find(".player-wrap").height()+5, ease:Cubic.easeOut});
                                }, 1000);
                            }});
                            TweenMax.to(owner.element.find(".caption"), 0.5, {y: 0, ease:Cubic.easeOut, onComplete: function (){
                                setTimeout(function () {
                                    TweenMax.to(owner.element.find(".caption"), 0.3, {y:owner.element.find(".player-wrap").height(), ease:Cubic.easeOut});
                                }, 1000);
                            }});
                        }
                    } else {
                        TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:1});
                        TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y:0, ease:Cubic.easeOut});
                        TweenMax.to(owner.element.find(".caption"), 0.5, {y:0, ease:Cubic.easeOut});
                    }
                });
            } else {
                var playerTouch = false;
                this.element.find(".video-player").on(touchstart, function ( e ){
                    playerTouch = true;
                });

                this.element.on(touchend, function ( e ) {
                    if(playerTouch){
                        playerTouch = false;
                        TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:1});
                        TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y: 0});
                        TweenMax.to(owner.element.find(".caption"), 0.5, {y: 0});
                        owner.element.removeClass("hide");
                        return;
                    } 
                    if(owner.element.is(".playing")){
                        if(!owner.element.is(".hide")){
                            TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:0});
                            TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y: owner.element.find(".player-wrap").height()+5, ease:Cubic.easeOut});
                            TweenMax.to(owner.element.find(".caption"), 0.5, {y:owner.element.find(".player-wrap").height(), ease:Cubic.easeOut});
                            owner.element.addClass("hide");
                        } else {
                            TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:1});
                            TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y: 0});
                            TweenMax.to(owner.element.find(".caption"), 0.5, {y: 0});
                            owner.element.removeClass("hide");
                        }
                    } else {
                        TweenMax.to(owner.element.find(".start-btn"), 0.5, {opacity:1});
                        TweenMax.to(owner.element.find(".player-wrap"), 0.5, {y: 0});
                        TweenMax.to(owner.element.find(".caption"), 0.5, {y: 0});
                        owner.element.removeClass("hide");
                    }
                    
                });
            }
        }


        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.video;
                this.timer;
                this.startTimer;
                this.saveVolum = 0;
                this.step = 0;
                initVideo.call(this);
            },

            play: function () {
                var owner = this;
                if(this.element.find(".poster").is(":visible")) {
                    this.element.find(".poster").hide();
                }

                if(this.video.paused) {


                    if(this.options.beforeStop != "") {
                        if(this.options.beforeStop == "*") {
                            $("*[data-video-control]").videoControl("pause");
                            $("*[data-audio-control]").each(function ( e ) {
                                if($(this).data("audio-button")) {
                                    $(this).data("audio-button").removeClass("playing");
                                }
                                if($(this)[0] != owner.element[0]) {
                                    $(this).audioControl("stop");
                                }
                            });
                        } else {
                            $(this.options.beforeStop).videoControl("pause");
                            $(this.options.beforeStop).audioControl("stop");
                            $(this.options.beforeStop).each(function ( e ) {
                                if($(this).data("audio-button")) {
                                    $(this).data("audio-button").removeClass("playing");
                                }
                            });
                        }

                    }
                    

                    var playPromise = this.video.play();
					if (playPromise !== undefined) {
						playPromise.then(function(){}).catch(function (error){});
                    }
                    this.element.addClass("playing");
                    this.timer = setInterval($.proxy(onUpdate, this), 1000/30);
                    if(this.options.player && this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").hide();
                        this.element.find(".pause-btn").show();
                    }
                    TweenMax.killTweensOf(this.element.find(".start-btn"));
                    TweenMax.to(this.element.find(".start-btn"), 0.5, {delay:2, opacity:0});
                    if(this.options.player){
                        TweenMax.killTweensOf(this.element.find(".player-wrap"));
                        TweenMax.killTweensOf(this.element.find(".caption"));
                        TweenMax.to(this.element.find(".player-wrap"), 0.5, {delay:2, y:this.element.find(".player-wrap").height()+5, ease:Cubic.easeOut});
                        TweenMax.to(this.element.find(".caption"), 0.5, {delay:2, y:this.element.find(".player-wrap").height(), ease:Cubic.easeOut});
                    }
                    this.element.addClass("hide");
					onUpdate.call(this);
                }
            },

            pause: function () {
                if(!this.video.paused) {
                    this.video.pause();
                    this.element.removeClass("playing");
                    clearInterval(this.timer);
                    clearTimeout(this.startTimer);
                    if(this.options.player && this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").show();
                        this.element.find(".pause-btn").hide();
                    }
                    TweenMax.killTweensOf(this.element.find(".start-btn"));
                    TweenMax.to(this.element.find(".start-btn"), 0.5, {opacity:1});
                    if(this.options.player){
                        TweenMax.killTweensOf(this.element.find(".player-wrap"));
                        TweenMax.killTweensOf(this.element.find(".caption"));
                        TweenMax.to(this.element.find(".player-wrap"), 0.5, {y:0, ease:Cubic.easeOut});
                        TweenMax.to(this.element.find(".caption"), 0.5, {y:0, ease:Cubic.easeOut});
                    }
                    this.element.removeClass("hide");
                }
            },

            stop: function () {
                this.video.pause();
                this.step = 0;
                clearInterval(this.timer);
                clearTimeout(this.startTimer);
                try{
                    this.video.currentTime = 0;
                } catch ( e ) {}
                this.element.removeClass("playing");
                this.element.find(".progress").attr("data-value", 0);

                if(this.options.player) {
                    if(this.element.find(".pause-btn").length > 0) {
                        this.element.find(".play-btn").show();
                        this.element.find(".pause-btn").hide();
                    }
                    this.element.find(".progress .bar").css({left: "0%"});
                    this.element.find(".progress .line").css({width: "0%"});
                }

                TweenMax.killTweensOf(this.element.find(".start-btn"));
                TweenMax.to(this.element.find(".start-btn"), 0.5, {opacity:1});
                if(this.options.player){
                    TweenMax.killTweensOf(this.element.find(".player-wrap"));
                    TweenMax.killTweensOf(this.element.find(".caption"));
                    TweenMax.to(this.element.find(".player-wrap"), 0.5, {y:0, ease:Cubic.easeOut});
                    TweenMax.to(this.element.find(".caption"), 0.5, {y:0, ease:Cubic.easeOut});
                }
                this.element.removeClass("hide");

                this.element.find(".caption-text").text("");
                this.element.trigger("stop");
                this.element.find(".poster").show();
            },

            seek: function ( time ) {
                var _this = this;
                try{this.video.currentTime = time;}
                catch(e){
                    console.log("seekError",e,time);
                    setTimeout(function () {
                        _this.video.currentTime = time;
                    }, 500);
                }
                if(this.options.section.length > 0) {
                    if(formatToSecond(this.options.section[this.options.section.length-1]) <= time)
                    {
                        this.step = this.options.section.length;
                    }
                    else {
                        for(var i=0; i<this.options.section.length; i++) {
                            if(formatToSecond(this.options.section[i]) > time){
                                this.step = i;
                                break;
                            }
                        }
                    }
                }
                onUpdate.call(this);
            },

            volume: function ( vol ) {
                this.video.volume = vol;
                if(window.sessionStorage) {
                    sessionStorage.setItem("volume", vol);
                }

                this.element.find(".volume-progress").attr("data-value", vol);

                if(vol == 0) {
                    if(this.element.find(".volume-btn").is(".active")) {
                        this.element.find(".volume-btn").removeClass("active");
                    }
                } else {
                    if(!this.element.find(".volume-btn").is(".active")) {
                        this.element.find(".volume-btn").addClass("active");
                    }
                }
            },

            muted: function ( flag ) {
                this.video.muted = flag;
                if(flag == true) {
                    this.element.find(".volume-progress").attr("data-value", 0);
                    this.element.addClass("muted");
                    this.element.find(".volume-btn").removeClass("active");
                } else {
                    this.element.find(".volume-progress").attr("data-value", this.video.volume);
                    this.element.removeClass("muted");
                    this.element.find(".volume-btn").addClass("active");
                }
            },
            

            fullscreen: function () {
                var owner = this;
                if(this.element.find(".poster").is(":visible")) {
                    this.element.find(".poster").hide();
                }

                if(this.options.beforeStop != "") {
                    if(this.options.beforeStop == "*") {
                        $("*[data-video-control]").each(function () {
                            if($(this)[0] != owner.element[0]) $(this).videoControl("pause");
                        });
                        $("*[data-audio-control]").audioControl("pause");
                    } else {
                        $(this.options.beforeStop).videoControl("pause");
                        $(this.options.beforeStop).audioControl("pause");
                    }
                }

                

                var fsEl = this.element[0];
                var fullScreenElement = document.fullscreenElement || document.msFullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement;
                var isFullscreen = fullScreenElement;
                
                if( !isFullscreen ) {

                    if (fsEl.requestFullscreen) {
                        fsEl.requestFullscreen();
                    } else if (fsEl.mozRequestFullScreen) {
                        fsEl.mozRequestFullScreen();
                    } else if (fsEl.webkitRequestFullscreen) {
                        fsEl.webkitRequestFullscreen();
                    } else if(fsEl.msRequestFullscreen){
                        fsEl.msRequestFullscreen();
                    } else if(fsEl.webkitEnterFullscreen){
                        fsEl.webkitEnterFullscreen();
                    } else {
                        this.video.webkitEnterFullscreen();
                    }

                    if(fsEl.requestFullscreen || 
                        fsEl.mozRequestFullScreen || 
                        fsEl.webkitRequestFullscreen || 
                        fsEl.msRequestFullscreen || 
                        fsEl.webkitEnterFullscreen) {
                        
                        $(document).on("webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange", function ( e ) {
                            var fullScreenElement = document.fullscreenElement || document.msFullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement;
                            if(!fullScreenElement){
                                owner.element.removeClass("fullscreen").find(".fullscreen-btn").removeClass("active");
                                $(fsEl).off("webkitfullscreenchange mozfullscreenchange fullscreenchange MSFullscreenChange");
                                owner.element.removeClass("fullscreen");
                                owner.element.find(".fullscreen-btn").removeClass("active");
                                if(owner.options.player) {
                                    if(typeof owner.element.find(".progress").data("range-slider") === "object") {
                                        owner.element.find(".progress").data("range-slider").fullscreen = false;
                                    }
                                    if(typeof owner.element.find(".volume-progress").data("range-slider") === "object") {
                                        owner.element.find(".volume-progress").data("range-slider").fullscreen = false;
                                    }
                                }
                                if(owner.element.find(".start-btn").length > 0) {
                                    var size = owner.element.height() / 947;
                                    if(size > 1) size = 1;
                                    TweenMax.set(owner.element.find(".start-btn > span"), {scaleX:size, scaleY:size});
                                }
                                setTimeout(function () {
                                    $(window).trigger("resize");
                                }, 500);
                            }
                        });
                    } else {
                        $(this.video).one("webkitendfullscreen", function ( e ) {
                            clearInterval(owner.timer);
                            owner.element.find(".play-btn").show();
                            owner.element.find(".pause-btn").hide();
                            owner.element.removeClass("playing fullscreen").find(".fullscreen-btn").removeClass("active");
                            owner.element.removeClass("fullscreen");
                            owner.element.find(".fullscreen-btn").removeClass("active");
                            if(owner.options.player) {
                                if(typeof owner.element.find(".progress").data("range-slider") === "object"){
                                    owner.element.find(".progress").data("range-slider").fullscreen = false;
                                }
                                if(typeof owner.element.find(".volume-progress").data("range-slider") === "object"){
                                    owner.element.find(".volume-progress").data("range-slider").fullscreen = false;
                                }
                            }
                            if(owner.element.find(".start-btn").length > 0) {
                                var size = owner.element.height() / 947;
                                if(size > 1) size = 1;
                                TweenMax.set(owner.element.find(".start-btn > span"), {scaleX:size, scaleY:size});
                            }
                            setTimeout(function () {
                                $(window).trigger("resize");
                            }, 500);
                        });
                    }

                    this.element.addClass("fullscreen");
                    this.element.find(".fullscreen-btn").addClass("active");
                    if(this.options.player) {
                        this.element.find(".range-slider").each(function ( e ) {
                            $(this).data("range-slider").fullscreen = true;
                        });
                    }

                    if(owner.element.find(".start-btn").length > 0) {
                        var size = $(window).height() / 947;
                        if(size > 1) size = 1;
                        TweenMax.set(owner.element.find(".start-btn > span"), {scaleX:size, scaleY:size});
                    }

                } else {
                    if (document.exitFullscreen) {
                        document.exitFullscreen();
                    } else if (document.mozCancelFullScreen) {
                        document.mozCancelFullScreen();
                    } else if (document.webkitExitFullscreen) {
                        document.webkitExitFullscreen();
                    } else if(document.msExitFullscreen){
                        document.msExitFullscreen();
                    }  
                    
                }
            },

            destroy: function () {
                
                this.stop();
                clearInterval(this.timer);
                clearTimeout(this.startTimer);
                $(this.video).off("loadedmetadata canplaythrough error");
                $(this.video).find("source").off("error");
                this.element.find(".play-btn, .pause-btn, .stop-btn, .volume-btn .jump-btn").off(click);
                this.element.find(".progress, .volume-progress").off("start change");
                this.element.find(".video-player").off("mouseenter mouseleave");
                $(FrameWork.wrapElement).off(click+".video-control");
                this._super();
            }
        });
    })();

    VideoControl.DEFAULT = {
        src: "", 
        vtt: "",
        poster: "",
        title: "", 
        player: false,
        autoplay: false,
        loop: false,
        muted: false,
        caption: [],
        lastStop: false,
        beforeStop: "",
        section: [],
        sectionPause: true,
        useRootPath: true
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('video-control');
            var options =  $.extend({}, VideoControl.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('video-control', (data = new VideoControl($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.VideoControl = VideoControl;
    $.fn.videoControl = Plugin;
    $.fn.videoControl.Constructor = VideoControl;

})(jQuery);




/**
 * Sequence
 */
(function ($){
    'use strict';

    var Sequence = Sequence || (function () {

        function initSequence() {      
            var owner = this;   
            if(this.options.useRootPath){
				this.image = $('<img src="' + FrameWork.rootPath + this.options.source + '/'+this.options.name+pad(this.currentFrame+1, this.options.padNum)+'.'+this.options.fileName+'">');
			}else{
				this.image = $('<img src="' + this.options.source + '/'+this.options.name+pad(this.currentFrame+1, this.options.padNum)+'.'+this.options.fileName+'">');
            }
			this.element.append(this.image);
            preloadImages.call(this);
            $(window).one("framework-start.ui", function (){
                owner.startTimer = setTimeout(function (){
                    if(owner.options.autoPlay)owner.play();
                }, 500);
            });
        }

        function pad(num, size) {
			 var s = "0000" + num;
			return s.substr(s.length - size);
        }

        function preloadImages() {
            var owner = this;
            var count = 0;
            for(var i=0; i<this.options.totalFrames-1; i++) {
                var image = new Image();
                if(this.options.useRootPath){
					image.src = FrameWork.rootPath + this.options.source + '/'+this.options.name + pad(i+1, this.options.padNum)+'.'+this.options.fileName;
                }else{
					image.src = this.options.source + '/'+this.options.name + pad(i+1, this.options.padNum)+'.'+this.options.fileName;
				}
				this.images.push(image);
                $(image).one("load error", function ( e ) {
                    count++;
                    if(count == owner.options.totalFrames-1) {
                        owner.element.trigger("init");
                    }
                });
            }
        }

        function unloadImages() {
            for(var i=0; i<this.images.length; i++) {
                this.images[i].src = "";
                this.images[i] = null;
            }
            this.images = [];
        }
        
        function onUpdate() {
            this.currentFrame++;
            this.element.trigger("update", [this.currentFrame, this.options.totalFrames]);
			if(this.currentFrame >= this.options.totalFrames) {	
                this.element.trigger("finish", [this.currentFrame, this.options.totalFrames]);
				if(this.options.loop) {
                    this.currentFrame = 0;
				} else {
                    clearInterval(this.timer);
                }
            }
            setImageSrc.call(this);
        }
        
        function setImageSrc () {
            if(this.options.useRootPath){
				this.image.attr("src", FrameWork.rootPath + this.options.source + '/'+this.options.name + pad(this.currentFrame+1, this.options.padNum) +'.'+ this.options.fileName);
			}else{
				this.image.attr("src", this.options.source + '/'+this.options.name + pad(this.currentFrame+1, this.options.padNum) +'.'+ this.options.fileName);
			}
		}


        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.timer;
                this.startTimer;
                this.currentFrame = 0;
                this.images = [];
                initSequence.call(this);
            },

            play: function () {
                if(this.currentFrame >= this.options.totalFrames) {
                    this.currentFrame = 0;
                }
                clearInterval(this.timer);
                this.timer = setInterval($.proxy(onUpdate, this), 1000/this.options.fps);
            },

            pause: function () {
                clearTimeout(this.startTimer);
                clearInterval(this.timer);
            },

            stop: function () {
                clearTimeout(this.startTimer);
                clearInterval(this.timer);
                this.currentFrame = 0;
                setImageSrc.call(this);
            },

            gotoAndPlay: function ( frame ) {
                clearInterval(this.timer);
                this.currentFrame = parseInt(frame);
                if(this.currentFrame < 0) this.currentFrame = 0;
                if(this.currentFrame > this.options.totalFrames-1) this.currentFrame = this.options.totalFrames-1;
                setImageSrc.call(this);
                this.timer = setInterval($.proxy(onUpdate, this), 1000/this.options.fps);
            },

            gotoAndStop: function ( frame ) {
                clearInterval(this.timer);
                this.currentFrame = parseInt(frame);
                if(this.currentFrame < 0) this.currentFrame = 0;
				if(this.currentFrame > this.options.totalFrames-1) this.currentFrame = this.options.totalFrames-1;
                setImageSrc.call(this);
            },

            destroy: function () {
                clearTimeout(this.startTimer);
                unloadImages.call(this);
                clearInterval(this.timer);
            }
        });
    })();

    Sequence.DEFAULT = {
        source: "", 
        name: "",
        totalFrames: 0,
        fps: 30, 
        loop: false,
        autoPlay: false,
        fileName: "jpg",
        padNum: 4,
		useRootPath:true
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('sequence');
            var options =  $.extend({}, Sequence.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('sequence', (data = new Sequence($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Sequence = Sequence;
    $.fn.sequence = Plugin;
    $.fn.sequence.Constructor = Sequence;

})(jQuery);




/**
 * QuizChoice
 */
(function ($){
    'use strict';

    var QuizChoice = QuizChoice || (function () {
        
        function initQuiz() {
            var owner = this;
            if(typeof this.options.answer === 'object') {
                this.element.find(".choice-item").on(click, function ( e ) {
                    var tar = $(this);
                    
                    if(owner.options.userChange){//정답 보기 버튼을 눌렀을 경우
                        console.log("len", owner.options.answer.length);
                        if(owner.options.answer.length == 1){//싱글
                            tar.closest(".quiz-choice").find(".choice-item").removeClass("check");
                            tar.addClass("check");
                        }else{//복수
                            var chkCnt = 0;                             
                            tar.closest(".quiz-choice").find(".choice-item").each(function(){
                                if($(this).is(".check")) chkCnt++;
                            });                            
                            if(chkCnt < owner.options.answer.length && !tar.is(".check")){ 
                                if(tar.is(".check")){
                                    tar.removeClass("check");                                 
                                }else{
                                    tar.addClass("check");
                                }
                            }else{
                                tar.removeClass("check");
                            }                            
                        }
                    }else{//바로정답 
                        if(!tar.is(".answer")) {
                            if(tar.find(".check")[0]){
                                var duration = parseFloat(getComputedStyle(tar.find(".check")[0])['transitionDuration']);
                                if(!duration) duration = 0.5;
                            } else {
                                duration = 0.5;
                            }
                            clearTimeout(owner.timer);
                            owner.element.find(".choice-item").removeClass("check");
                            $(this).addClass("check");

                            owner.timer = setTimeout(function () {
                                tar.removeClass("check");
                            }, duration * 1000);
                        
                            if(checkAnswer.call(owner, tar.index()+1)) {
                                tar.addClass("answer");
                                owner.element.trigger("success", [tar.index()+1]);
                            } else {
                                owner.element.trigger("failed", [tar.index()+1]);
                            }
                        
                            checkFinish.call(owner);
                        }
                    }
                });
            }
            else if(this.options.answer === 'order') {
                this.element.find(".choice-item").on(click, function ( e ) {
                    var tar = $(this);
                    if(!tar.is(".answer")) {
                        if(tar.index() == owner.element.find(".choice-item.answer").length) {
                            if(tar.find(".check")[0]){
                                var duration = parseFloat(getComputedStyle(tar.find(".check")[0])['transitionDuration']);
                                if(!duration) duration = 0.5;
                            } else {
                                duration = 0.5;
                            }
                            clearTimeout(owner.timer);
                            owner.element.find(".choice-item").removeClass("check");
                            $(this).addClass("check");
                            owner.timer = setTimeout(function () {
                                tar.removeClass("check");
                            }, duration * 1000);

                            tar.addClass("answer");
                            owner.element.trigger("success", [tar.index()+1]);
                        } else {
                            owner.element.trigger("failed", [tar.index()+1]);
                        }
                        checkFinish.call(owner);
                    }
                });

            }
        }

        function checkAnswer ( idx ) {
            if($.inArray(idx, this.options.answer) > -1) {
                return true;
            }
            return false;
        }

        function checkFinish() {
            if(this.options.answer == 'order') {
                if(this.element.find(".choice-item.answer").length == this.element.find(".choice-item").length) {
                    this.element.trigger("finish");
                }
            } else {
                if(this.element.find(".choice-item.answer").length == this.options.answer.length) {
                    this.element.trigger("finish");
                }
            }
            
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.timer;
                initQuiz.call(this);
            },

            reset: function () {
                clearTimeout(this.timer);
                this.element.find(".choice-item").removeClass("answer check");
            },
            okAnswer: function(callbak){//전체 정답 피드백 bool 
                var owner = this;
                var len = owner.options.answer.length;
                var ansCnt = 0;                
                owner.element.find(".choice-item").each(function(){                    
                    for(var i=0;i<len;i++){
                        if(($(this).index() == (parseInt(owner.options.answer[i])-1)) && $(this).is(".check") ) ansCnt++;
                        //console.log("test1",$(this).index(),parseInt(owner.options.answer[i])-1,$(this).is(".check"));
                    }
                });
                if(len == ansCnt){
                    callbak(true);
                }else{
                    callbak(false);
                }
            },
            showAnswer: function () {
                var owner = this;
                if(this.options.answer == 'order') {
                    owner.element.find(".choice-item").addClass("answer");
                } else {
                    $.each(this.options.answer, function (i, answer){
                        owner.element.find(".choice-item").eq(answer-1).addClass("answer");
                    });
                }
                this.element.trigger("finish");
            },

            destroy: function () {
                clearTimeout(this.timer);
                this.element.find(".choice-item").off(click);
                this._super();
            }
        });
    })();

    QuizChoice.DEFAULT = {
        answer: [],
        userChange: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('quiz-choice');
            var options =  $.extend({}, QuizChoice.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('quiz-choice', (data = new QuizChoice($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.QuizChoice = QuizChoice;
    $.fn.quizChoice = Plugin;
    $.fn.quizChoice.Constructor = QuizChoice;

})(jQuery);




/**
 * Drawing
 */
(function ($){
    'use strict';

    var Drawing = Drawing || (function () {
        
        function initDrawing() {
            var owner = this;
            var width = parseInt(getComputedStyle(this.element[0])['width']);
            var height = parseInt(getComputedStyle(this.element[0])['height']);
            this.element.prepend('<canvas class="dummy-canvas" width="'+width+'" height="'+height+'"></canvas>');
            this.element.prepend('<canvas class="org-canvas" width="'+width+'" height="'+height+'"></canvas>');
            this.element.find("canvas").css({position: "absolute", left: 0, top: 0});
            this.element.find(".dummy-canvas").hide();
            this.canvas = this.element.find(".org-canvas")[0];
            this.canvas2 = this.element.find(".dummy-canvas")[0];

            var width = parseFloat(getComputedStyle(owner.element[0])['width']);
            var height = parseFloat(getComputedStyle(owner.element[0])['height']);
            $(owner.canvas).attr("width", width).attr("height", height);
            $(FrameWork.wrapElement).off(click);

            this.ctx = this.canvas.getContext("2d");
            this.ctx2 = this.canvas2.getContext("2d");

            this.element.on(touchstart, $.proxy(onTouchStart, this));
            $(window).on(touchmove+".drawing", $.proxy(onTouchMove, this));
            $(window).on(touchend+".drawing", $.proxy(onTouchEnd, this));
        }

        function onTouchStart ( e ) {
           
            if(this.isEnabled) {
                var pageX = e.pageX;
                var pageY = e.pageY;

                if(e.originalEvent.changedTouches) {
                    pageX = e.originalEvent.changedTouches[0].clientX;
                    pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var x = (pageX - this.element.offset().left) * window.scale;
                var y = (pageY - this.element.offset().top) * window.scale;

                this.ctx.beginPath();
                this.ctx.lineWidth = this.options.strokWidth;
                this.ctx.strokeStyle = this.options.strokColor;
                this.ctx.lineCap = "round";
                this.ctx.lineJoin = "round";

                if(this.isEraser) {
                    this.ctx.globalCompositeOperation = "destination-out";
                } else {
                    this.ctx.globalCompositeOperation = "source-over";
                }

                if(!this.isStraight) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.startX = x;
                    this.startY = y;
                }

                this.isTouch = true;

                e.preventDefault();
                e.stopPropagation();
            }
        }

        function onTouchMove ( e ) {
            if(this.isTouch) {
                this.isMove = true;
                var pageX = e.pageX;
                var pageY = e.pageY;
                if(e.originalEvent.changedTouches) {
                    pageX = e.originalEvent.changedTouches[0].clientX;
                    pageY = e.originalEvent.changedTouches[0].clientY;
                }

                var x = (pageX - this.element.offset().left) * window.scale;
                var y = (pageY - this.element.offset().top) * window.scale;

                if(!this.isStraight) {
                    this.ctx.lineTo(x, y);
                    this.ctx.stroke();
                } else {
                    this.endX = x;
                    this.endY = y;

                    this.ctx2.clearRect(0, 0, this.canvas2.width, this.canvas2.height);
                    this.ctx2.beginPath();
                    this.ctx2.lineWidth = this.options.strokWidth;
                    this.ctx2.strokeStyle = this.options.strokColor;
                    this.ctx2.lineCap = "round";
                    this.ctx2.lineJoin = "round";
                    this.ctx2.moveTo(this.startX, this.startY);
                    this.ctx2.lineTo(this.endX, this.endY);
                    this.ctx2.stroke();
                }

                e.preventDefault();
                e.stopPropagation(); 
            }
        }

        function onTouchEnd ( e ) {
            if(this.isTouch) {
                if(this.isStraight && this.isMove) {
                    this.ctx.beginPath();
                    this.ctx.lineWidth = this.options.strokWidth;
                    this.ctx.strokeStyle = this.options.strokColor;
                    this.ctx.globalCompositeOperation = "source-over";
                    this.ctx.moveTo(this.startX, this.startY);
                    this.ctx.lineTo(this.endX, this.endY);
                    this.ctx.stroke();
                    
                    this.ctx2.clearRect(0, 0, this.canvas2.width, this.canvas2.height);
                    this.ctx2.beginPath();
                } 
                this.isTouch = false;
                this.isMove = false;
            }
        }

        function dataURItoBlob(dataURI) {
            var byteString = atob(dataURI.split(',')[1]);
            var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0]
            var ab = new ArrayBuffer(byteString.length);
            var ia = new Uint8Array(ab);
            for (var i = 0; i < byteString.length; i++){
                ia[i] = byteString.charCodeAt(i);
            }
            var bb = new Blob([ab], { "type": mimeString });
            return bb;
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.canvas;
                this.canvas2;
                this.ctx;
                this.ctx2;
                this.startX = 0;
                this.startY = 0;
                this.endX = 0;
                this.endY = 0;
                this.isTouch = false;
                this.isMove = false;
                this.isEnabled = false;
                this.isEraser = false;
                this.isStraight = false;
                initDrawing.call(this);
            },

            enabled: function ( flag ){
                this.isEnabled = flag;
            },

            eraser: function ( flag ) {
                this.isEraser = flag;
            },

            straight: function ( flag ) {
                this.isStraight = flag;
                if(flag)    this.element.find(".dummy-canvas").show();
                else    this.element.find(".dummy-canvas").hide();
            },

            strokColor: function ( color ) {
                this.options.strokColor = color;
            },

            strokWidth: function ( width ) {
                this.options.strokWidth = width;
            },

            save: function () {
                var owner = this;
                var blob = dataURItoBlob(this.canvas.toDataURL("images/png"));
                var img = '<img src="'+URL.createObjectURL(blob)+'" />';
                owner.element.trigger("save", [img]);
            },

            reset: function () {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.ctx.beginPath();
            },

            destroy: function () {
                this.element.off(touchstart);
                $(window).off(touchmove+".drawing");
                $(window).off(touchend+".drawing");
                this._super();
            }
        });
    })();

    Drawing.DEFAULT = {
        strokColor: "#000000",
        strokWidth: 3
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('drawing');
            var options =  $.extend({}, Drawing.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('drawing', (data = new Drawing($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Drawing = Drawing;
    $.fn.drawing = Plugin;
    $.fn.drawing.Constructor = Drawing;

})(jQuery);




/**
 * ThreeViewer
 */
(function ($){
    'use strict';

    var ThreeViewer = ThreeViewer || (function () {
        
        function initViewer() {
            var owner = this;
            var style = getComputedStyle(this.element[0]);
            var w = parseInt(style["width"]);
            var h = parseInt(style["height"]);
            this.element.append('<iframe src="' + FrameWork.threeViewerPath + '/' + this.options.type + '_viewer.html" width="' + w + '" height="' + h + '" scrolling="no" frameborder="0"></iframe>');
            this.iframe = this.element.find("iframe");
            this.element.find("iframe").one("load", function ( e ) {
                var win = owner.element.find("iframe").get(0).contentWindow;
                var path = "../" + FrameWork.rootPath;
                if(FrameWork.rootPath == "") path = "../module_guide/";
                win.init(path + owner.options.src, w, h);
            });
        }
        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                initViewer.call(this);
            },

            changeModel: function ( src ) {
                this.options.src = src;
                var win = this.element.find("iframe").get(0).contentWindow;
                var path = "../" + FrameWork.rootPath;
                if(FrameWork.rootPath == "") path = "../module_guide/";
                win.loadModel(path + src);
            },

            destroy: function () {
                this.iframe[0].src = "";
                this._super();
            }
        });
    })();

    ThreeViewer.DEFAULT = {
        src: '',
        type: 'orbit'
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('three-viewer');
            var options =  $.extend({}, ThreeViewer.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('three-viewer', (data = new ThreeViewer($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.ThreeViewer = ThreeViewer;
    $.fn.threeViewer = Plugin;
    $.fn.threeViewer.Constructor = ThreeViewer;

})(jQuery);


/**
 * Magnify
 */
(function ($){
    'use strict';

    var Magnify = Magnify || (function () {
        
        function initMagnify() {
            setGlass.call(this);
            if(this.options.hover && !isMobile) {
                this.element.find(" > .magnify-target").on("mouseenter", $.proxy(onEnter, this));
                this.element.find(" > .magnify-target").on("mouseleave", $.proxy(onLeave, this));
            } else {
                this.element.find(" > .magnify-target").on(touchstart, $.proxy(onEnter, this));
                $(window).on(touchend+".magnify", $.proxy(onLeave, this));
            }

            $(window).on(touchmove+".magnify", $.proxy(onTouchMove, this));
        }

        function onEnter ( e ) {
            var pageX = e.pageX;
            var pageY = e.pageY;

            if(e.originalEvent.changedTouches) {
                pageX = e.originalEvent.changedTouches[0].clientX;
                pageY = e.originalEvent.changedTouches[0].clientY;
            }
            this.moveEnabled = true;
            this.element.find(".glass").fadeIn(300);
            moveGlass.call(this, pageX, pageY);
        }

        function onLeave ( e ) {
            this.moveEnabled = false;
            this.element.find(".glass").fadeOut(300);
        }

        function onTouchMove ( e ) {
            if(this.moveEnabled) {
                var pageX = e.pageX;
                var pageY = e.pageY;

                if(e.originalEvent.changedTouches) {
                    pageX = e.originalEvent.changedTouches[0].clientX;
                    pageY = e.originalEvent.changedTouches[0].clientY;
                }
                moveGlass.call(this, pageX, pageY);
            }
        }

        function moveGlass(pageX, pageY) {
            var glass = this.element.find(".glass");
            var glassWidth = glass.width() + parseInt(glass.find(".glass-target").css("border-width"));
            var glassHeight = glass.height() + parseInt(glass.find(".glass-target").css("border-width"));
            var x = (pageX - this.element.offset().left - (glassWidth/2)) * window.scale;
            var y = (pageY - this.element.offset().top - (glassHeight/2)) * window.scale;

            if(x < -glassWidth/2)                                x = -glassWidth/2;
            else if(x > this.element.width() - (glassWidth/2))   x = this.element.width() - (glassWidth/2);
            if(y < -glassHeight/2)                               y = -glassHeight/2;
            else if(y > this.element.height() - (glassHeight/2)) y = this.element.height() - (glassHeight/2);
            
            TweenMax.set(glass, {x: x, y: y});
            
            var x2 = -(x * (this.options.scale * 0.01))-((glassWidth/2) * ((this.options.scale * 0.01)-1));
            var y2 = -(y * (this.options.scale * 0.01))-((glassHeight/2) * ((this.options.scale * 0.01)-1));
            TweenMax.set(glass.find(".glass-target > div"), {x: x2-parseInt(glass.find(".glass-target").css("border-width")), y:y2-parseInt(glass.find(".glass-target").css("border-width"))});
        }

        function setGlass () {
            var cloneTarget = this.element.find(".magnify-target").clone();
            cloneTarget.css({width: this.element.width(), height: this.element.height()});
            TweenMax.set(cloneTarget, {scaleX: this.options.scale * 0.01, scaleY: this.options.scale * 0.01, transformOrigin: "0 0", force3D: true});
            this.element.find(".glass").append('<div class="glass-target"></div>').hide();
            this.element.find(".glass-target").append(cloneTarget);
        }

        
        return BaseUI.extend({
            init : function (element, options) {
                this._super(element, options);
                this.moveEnabled = false;
                initMagnify.call(this);
            },

            destroy: function () {
                this.element.find(" > .magnify-target").off("mouseenter mouseleave");
                this.element.find(" > .magnify-target").off(touchstart);
                $(window).off(touchend+".magnify");
                $(window).off(touchmove+".magnify");
                this._super();
            }
        });
    })();

    Magnify.DEFAULT = {
        scale: 200,
        hover: false
    };

    function Plugin(option, params) {
        return this.each(function () {
            var $this = $(this);
            var data = $this.data('magnify');
            var options =  $.extend({}, Magnify.DEFAULT, typeof option == "object" && option);
            if(!data || typeof data == 'string') $this.data('magnify', (data = new Magnify($this, options)));
            if(typeof option == 'string') data[option](params);
        });
    }

	window.Magnify = Magnify;
    $.fn.magnify = Plugin;
    $.fn.magnify.Constructor = Magnify;

})(jQuery);


// p5play를 이용한 sequence 처리 추가 (2023.04.21)

/**
 *  SequenceP5: p5play
 *  Sequence
 */
(function ($) {
    var utilx = utilx || (function () {
        return {
            exist$: function (_$m) {
                return (_$m instanceof jQuery) && _$m.length > 0;
            },
            toBoolean: function (_v) {
                if (typeof _v === "boolean") return _v;
          
                let _s = utilx.trim(_v).replace(/'"/gi, "").toLowerCase();
          
                switch (_s) {
                  case "true":
                  case "1":
                    return true;
          
                  default:
                    return false;
                }
            },
            rebuild: function (_o, _k) {
                let o = null;
          
                if(Array.isArray(_k)) {
                  if(Array.isArray(_o)) {
                    for(let i=0;i<Math.min(_o.length, _k.length);++i) {
                      if(o == null) o = {};
                      o[_k[i]] = _o[i];
                    }
                  }
                  else if(typeof _o === "object") {
                    for(let i=0;i<_k.length;++i) {
                      if(_o[_k[i]] != null) {
                        if(o == null) o = {};
                        o[_k[i]] = _o[_k[i]];
                      }
                    }
                  }
                }
          
                return o;
            },
            pad: function(_src, _length, _pad) {
                if(typeof _src == "number") _src = _src.toString(10);
                if(_length == null) _length = 2;
                if(String(_src).length >= _length) return _src;
          
                let pad = "";
                if(_pad == null) _pad = "0";
                for(let i=0;i<_length-_src.length;++i) pad += _pad;
          
                return pad + _src;
            },
            toArray: function (_args) {
                if (_args == null) return null;
                if (Array.isArray(_args)) return _args;
          
                if (typeof _args == "number" || typeof _args == "boolean")
                  _args = [_args];
                else if (typeof _args == "string") {
                  let t = utilx.trim(_args).replace(/\](.*?)\,(.*?)\[/g,"],[").split(/\]\,\[/);
                  for(i=0;i<t.length;++i) {
                    t[i] = String(utilx.trim(t[i]).replace(/\[/g, "").replace(/\]/g, "")).split(",")
                  }
                  _args = t;
                }
          
                if (_args.length <= 0) return null; // return [];
                if (_args.length == 1 && Array.isArray(_args[0])) _args = _args[0];
          
                return _args;
            }
        }
    })();

    var p5Util = p5Util || (function () {
      const _p5play = [
        "play", "pause", "stop", "gotoAndPlay", "gotoAndStop",
        "gotoFirst", "gotoLast", "loop", "fps", "setRewind", "width", "height", "getInstance", "getData", "getAniList", "getAni", "getAniCount", "changeAni", "nextAni", "addAni", "renew"
      ];
      const _sequence = ["play", "pause", "stop", "gotoAndPlay", "gotoAndStop"];
  
      function _getInstance(_$m) {
        let p5;
        if(utilx.exist$(_$m) && _isP5play(_$m)) {
          _$m.p5play("getInstance", function(_p5) {
            p5 = _p5;
          });
        }
        return p5;
      }
  
      function _isP5play(_$m) {
        return _$m.hasAttr$("data-p5play");
      }
  
      function _isSequence(_$m) {
        return _$m.hasAttr$("data-sequence");
      }
  
      return {
        do: function(_$m, _f, _p) {
          const owner = this;
  
          if(_$m == null || _$m.length <= 0) return null;
  
          _$m.each(function(_idx, _m) {
            if(_isP5play.call(owner, $(this)) && _p5play.indexOf(_f) >= 0) {
              $(this).p5play(_f, _p);
            }
            else if(_isSequence.call(owner, $(this)) && _sequence.indexOf(_f) >= 0) {
              $(this).sequence(_f, _p);
            }
            else {
              Debug.warning(`p5Util.do 함수에 적합하지 않은 작업을 시도하려 했습니다. class='${$(this).attr("class")}', method='${_f}', count=${_idx}`);
            }
          });
          return _$m;
        },
        isP5play: function(_$m) {
          return _isP5play.call(this, _$m);
        },
        isLooping: function(_$m) {
          let p5 = _getInstance.call(this, _$m);
          if(p5 != null) return p5.isLooping();
          else return null;
        },
        getInstance: function(_$m) {
          return _getInstance.call(this, _$m);
        },
        getTotal: function(_$m) {
          let length = 0;
  
          if(_isP5play.call(this, _$m)) {
            _$m.p5play("getAniList", function(_a) {
              if(Array.isArray(_a)) length = _a.length;
            });
          }
  
          return length;
        },
        getAniName: function(_$m) {
          let name = "";
  
          if(_isP5play.call(this, _$m)) {
            _$m.p5play("getData", function(_o) {
              if(_o != null && _o.name != null) name = _o.name;
            });
          }
          return name;
        },
        getAniCount: function(_$m) {
          let id = 0;
  
          if(_isP5play.call(this, _$m)) {
            _$m.p5play("getAniCount", function(_id) {
              id = _id;
            });
          }
          return id;
        },
        getTotalFrames: function(_$m) {
          let total = 0;
  
          if(_isP5play.call(this, _$m)) {
            _$m.p5play("getData", function(_o) {
              if(_o != null && _o.total != null) total = _o.total;
            });
          }
          return total;
        },
        getCurrentFrame: function(_$m) {
          let frame = 0;
  
          if(utilx.exist$(_$m) && _isP5play(_$m)) {
            _$m.p5play("getAni", function(_ani) {
              if(_ani != null) frame = _ani.frame;
            });
          }
          return frame;
        },
  
        addAni: function(_$m, _file, _total, _path) {
          let name = "";
  
          if(_isP5play.call(this, _$m)) {
            _$m.p5play("addAni", { file: _file, total: _total, source: _path,
              callback: function(_o) {
                name = _o.name;
              }
            });
          }
          return name;
        }
  
      }
    })();
  
    var SequenceP5 = SequenceP5 || (function () {
      const _E = {
        "update": "update",
        "finish": "finish"
      }
  
      const _A = {
        "_frame": "data-frame"
      }
  
      const _KEYS = ["source", "file", "total", "name"];
  
      function initModule() {
        const owner = this;
  
        this.isAutoPlay = utilx.toBoolean(this.options.autoPlay);
  
        let path = '';
        let image = new Image();
  
        // fileList: 목록
        if(this.options.fileList != null) {
          let list = [];
  
          if(Array.isArray(this.options.fileList)) {
            list = this.options.fileList;
          }
          else {
            let t = _washPath.call(owner, this.options.fileList);
            if(t.charAt(0) == "$") t = t.substring(1);
            list = window[t];
          }
  
          for(let i=0;i<list.length;++i) {
            let source = "";
            let file = "";
            let total = 1;
            let name = null;
  
            let o = utilx.rebuild(list[i], _KEYS);
            if(o != null) {
              if(o.source != null) source = _washPath.call(owner, o.source);
              if(o.file != null) file = _washPath.call(owner, o.file);
              if(!isNaN(o.total)) total = parseInt(o.total);
              if(o.name != null) name = _washPath.call(owner, o.name);
            }
  
            if(file != "") {
              path = `${source}/${file}`;
              if(owner.options.useRootPath) path = `${FrameWork.rootPath}${path}`;
              image.src = path; // 문제가 있는 경우가 있는지 확인 필요
              _addAni.call(owner, `${path}`, total, name);
            }
          }
        }
        // file: 한번에 지정
        else if(this.options.file != null && this.options.file != "") {
          path = `${_washPath.call(owner, this.options.source)}/${_washPath.call(owner, this.options.file)}`;
          if(this.options.useRootPath) path = `${FrameWork.rootPath}${path}`;
          image.src = path;
          _addAni.call(this, `${path}`, this.options.totalFrames);
        }
        // sequence와 같은 형식
        else {
          path = `${_washPath.call(owner, this.options.source)}/${_washPath.call(owner, this.options.name)}`;
          if(this.options.useRootPath) path = `${FrameWork.rootPath}${path}`;
          path = `${path}${utilx.pad(1, this.options.padNum)}.${this.options.fileName}`;
          image.src = path;
          _addAni.call(this, `${path}`, this.options.totalFrames);
        }
  
        // 미리보기 이미지 붙이기
        if(image.src != "") {
            owner.$preWrap = $("<div style='position: absolute; left: 50%; top: 50%;'></div>");
            this.element.append(owner.$preWrap);
            owner.$preWrap.append(this.$image = $(image));
        }
  
        // call _initCanvas
        let skip = false;
  
        // 1. area 지정
        if(this.options.area != null) {
          let t = utilx.toArray(this.options.area);
          if(Array.isArray(t)) {
            skip = true;
  
            try {
              let w = Math.round(t[0]);
              let h = Math.round(t[1]);
              _initCanvas.call(this, w, h);
              __setSize(w, h);
            }
            catch(err) {}
          }
        }
  
        // 2. area가 없으면 image의 실제 값을 이용. 단, fileList를 이용할 때는 load 이벤트를 사용할 수 없음
        if(!skip && this.$image != null) {
          this.$image.on("load", function(e) {
            let w = 0;
            let h = 0;

            try {
                w = $(this)[0].width;
                h = $(this)[0].height;
                _initCanvas.call(owner, w, h);
                __setSize();

                owner.element.css({
                    "width": `${w}px`,
                    "height": `${h}px`
                });
                owner.$image.css({
                    "position": "absolute",
                    "left": `${0-w/2}px`,
                    "top": `${0-h/2}px`
                });
            }
            catch(err) {
                console.log("[ERROR]", err)
            }
          });
        }
  
        ////// local method
        function __setSize(_w, _h) {
          let w = 0;
          let h = 0;
  
          if(_w != null && _w > 0) {
            w = _w;
          }
          else if(!isNaN(owner.options.width) && owner.options.width > 0) {
            w = owner.options.width;
          }
          else if(owner.options.isFit && $(owner.element).width() > 0) {
            w = $(owner.element).width();
          }
  
          if(_h != null && _h > 0) {
            h = _h;
          }
          if(!isNaN(owner.options.height) && owner.options.height > 0) {
            h = owner.options.height;
          }
          else if(owner.options.isFit && $(owner.element).height() > 0) {
            h = $(owner.element).height();
          }
  
          if(w > 0) {
            _setWidth.call(owner, w);
            if(utilx.exist$(owner.$image)) owner.$image.css("width", w);
          }
  
          if(h > 0) {
            _setHeight.call(owner, h);
            if(utilx.exist$(owner.$image)) owner.$image.css("height", h);
          }
        }
      }
  
      function _initCanvas(_w, _h) {
        const owner = this;
        owner.aniID = 0;
  
        this.p5 = new p5((_p) => {
          _p.preload = function() {
            if(!owner.options.usePreload) {
              $("#p5play-intro").hide();
              $("#p5_loading").hide();
            }
          }
  
          _p.setup = function() {
            this.createCanvas(_w, _h);
            this.frameRate(owner.fps = parseInt(owner.options.fps));
  
            owner.sprite = this.createSprite(Math.round(_w/2), Math.round(_h/2), _w, _h);
  
            if(owner.aniList != null && owner.aniList.length > 0) {
                for(let i=owner.aniList.length-1; i>=0; --i) {
                    let o = owner.aniList[i];
                    owner.sprite.addAni(o.name, o.url, o.total);
                    //owner.ani = this.loadAni(o.url, o.total);
                }
            }
  
            _setLoop.call(owner, utilx.toBoolean(owner.options.loop));
            if(!owner.isAutoPlay) owner.sprite.ani.stop();

            // 썸네일 교체를 정밀하게 제어
            try {
                let c = this.canvas;
                if($(c) instanceof jQuery) {
                    $(c).css({"opacity": 0});
                    setTimeout(function() {
                        if($(c).length > 0) {
                            $(c).css({"opacity": 1});
                            setTimeout(function() { _removeImage.call(owner); }, 0);
                        }
                    }, 500);
                }
            }
            catch(err){ console.log("[ERROR!]", err); }
          }
  
          _p.draw = function() {
            this.clear();
            //this.animation(owner.ani, Math.floor(_w/2), Math.floor(_h/2));
            
            if(owner.sprite != null && owner.sprite.ani != null && owner.sprite.ani.playing) {
              $(owner.element).attr(_A._frame, owner.sprite.ani.frame);
              $(owner.element).trigger(_E.update, owner.sprite.ani.frame);
              if(owner.sprite.ani.frame >= _getTotalFrames.call(owner) - 1) $(owner.element).trigger(_E.finish);
            }
          }
        }, owner.element[0]);
        //$(this.element).append(this.p5.canvas);
      }
  
      function _addAni(_url, _total, _name) {
        const owner = this;
  
        if(_url == null) return -1;
        if(_total == null) _total = 1;
  
        if(owner.aniList == null) owner.aniList = [];
        if(owner.aniList.length > 0) {
          for(let i=0; i<owner.aniList.length; ++i) {
            if(owner.aniList[i] != null) {
              if(_name != null && owner.aniList[i].name == _name) {
                owner.aniList[i].url = _url;
                owner.aniList[i].total = _total;
                return i;
              }
              else if(owner.aniList[i].url == _url) {
                owner.aniList[i].total = _total;
                return i;
              }
            }
          }
        }
  
        owner.aniList.push({
          name: (_name != null ? _name : `ani${owner.aniList.length}`),
          url: _url,
          total: _total
        });
  
        return owner.aniList.length-1;
      }
  
      function _changeAni(_name) {
        if(this.sprite != null) {
          let isOK = false;
  
          if(
            !isNaN(_name) &&
            this.aniList != null &&
            this.aniList.length > _name &&
            this.aniList[_name] != null
          ) {
            this.aniID = _name;
            _name = this.aniList[_name];
            isOK = true;
          }
          else if(this.aniList != null) {
            for(let i=0;i<this.aniList.length;++i) {
              if(this.aniList[i].name == _name) {
                this.aniID = i;
                isOK = true;
                break;
              }
            }
          }
  
          if(isOK) this.sprite.ani = _name;
        }
      }
  
      function _setLoop(_b) {
        if(this.sprite != null && this.sprite.ani != null) {
          _b ? this.sprite.ani.loop() : this.sprite.ani.noLoop();
        }
      }
  
      function _checkFrame(_frame) {
        if(isNaN(_frame)) _frame = 0;
  
        _frame = Math.floor(_frame);
  
        if(_frame < 0) _frame = 0;
        if(_frame >= _getTotalFrames.call(this)) {
          _frame = this.aniList[this.aniID].total-1;
        }
  
        return _frame;
      }
  
      function _getTotalFrames() {
        if(
          this.aniList != null &&
          this.aniList.length > this.aniID &&
          this.aniList[this.aniID] != null &&
          this.aniList[this.aniID].total != null
        ) {
          return this.aniList[this.aniID].total;
        }
        else {
          return 1;
        }
      }
  
      function _play(_frame) {
        if(this.sprite != null && this.sprite.ani != null) {
          if(this.isRewind) this.sprite.ani.rewind();
          else {
            _frame != null ? this.sprite.ani.play(_frame) : this.sprite.ani.play();
          }
          _removeImage.call(this);
        }
        else {
          this.isAutoPlay = true;
        }
      }
  
      function _setWidth(_n) {
        if(this.p5 && this.p5.canvas) $(this.p5.canvas).css("width", `${_n}px`);
      }
  
      function _setHeight(_n) {
        if(this.p5 && this.p5.canvas) $(this.p5.canvas).css("height", `${_n}px`);
      }
  
      // 사이즈 참고 및 미리보기용 $image 지우기
      function _removeImage() {
        try {
          if(utilx.exist$(this.$image)) {
            this.$image.remove();
            this.$image = null;
          }
        } catch(err) {};
      }
  
      // 애니 초기화
      function _clear() {
        this.aniList = null;
        if(this.sprite != null && this.sprite.ani != null) this.sprite.ani.stop();
        this.sprite = null;
        $(this.p5.canvas).remove();
      }
  
      // 주소값 정리
      function _washPath(_s) {
        if(_s == null) return "";
        if(_s.charAt(0) == "/") _s = _s.substring(1);
        if(_s.length >= 1 && _s.charAt(_s.length-1) == "/") _s = _s.substring(0, _s.length-1);
        //if(_s.length >= 1 && _s.charAt(_s.length-1) == "/") _s = _s.substring(0, _s.length-2);
        return _s;
      }
  
      return BaseUI.extend({
        init : function (element, options) {
          this._super(element, options);
  
          // 변수 초기화
          this.isRewind = false;
          this.isAutoPlay = true;
  
          initModule.call(this);
        },
  
        play: function () {
          if(this.sprite != null && this.sprite.ani != null) {
            if(this.isRewind && this.sprite.ani.frame <= 0) this.sprite.ani.play(_getTotalFrames.call(this)-1);
            if(!this.isRewind && this.sprite.ani.frame >= _getTotalFrames.call(this)-1) this.sprite.ani.play(0);
          }
          
          _play.call(this);
        },
  
        pause: function () {
          if(this.sprite != null && this.sprite.ani != null) {
            this.sprite.ani.stop();
          }
        },
  
        stop: function () {
          if(this.sprite != null && this.sprite.ani != null) {
            this.sprite.ani.play(0);
            this.sprite.ani.stop();
          }
  
          $(this.element).attr(_A._frame, 0);
        },
  
        gotoAndPlay: function (_frame) {
          _play.call(this, _checkFrame.call(this, _frame));
        },
  
        gotoAndStop: function (_frame) {
          if(this.sprite != null && this.sprite.ani != null) {
            this.sprite.ani.play(_frame = _checkFrame.call(this, _frame));
            this.sprite.ani.stop();
          }
  
          $(this.element).attr(_A._frame, _frame);
        },
  
        // 추가
        gotoFirst: function () {
          if(this.sprite != null && this.sprite.ani != null) {
            this.sprite.ani.play(0);
            this.sprite.ani.stop();
          }
          
          $(this.element).attr(_A._frame, 0);
        },
  
        gotoLast: function () {
          const _frame = _getTotalFrames.call(this) - 1;
          if(this.sprite != null && this.sprite.ani != null) {
            this.sprite.ani.play(_frame);
            this.sprite.ani.stop();
          }
          
          $(this.element).attr(_A._frame, _frame);
        },
  
        loop: function (_b) {
          _setLoop.call(this, _b);
        },
  
        fps: function (_fps) {
          this.fps = parseInt(_fps);
          this.frameRate(owner.fps);
        },
  
        setRewind: function (_b) {
          this.isRewind = _b != null ? _b : true;
          if(this.sprite != null && this.sprite.ani != null && this.sprite.ani.playing) {
            this.isRewind ? this.sprite.ani.rewind() : this.sprite.ani.play();
          }
        },
  
        width: function (_n) {
          _setWidth.call(this, _n);
        },
  
        height: function (_n) {
          _setHeight.call(this, _n);
        },
  
        getInstance: function(_callback) {
          if(typeof _callback === "function") {
            _callback(this.p5);
          }
        },
  
        getData: function(_callback) {
          if(typeof _callback === "function") {
            if(this.aniID >= 0 && this.aniID < this.aniList.length) {
              _callback(this.aniList[this.aniID]);
            }
            else {
              _callback(null);
            }
          }
        },
  
        getAniList: function(_callback) {
          if(typeof _callback === "function") {
            _callback(this.aniList);
          }
        },
  
        getAni: function(_callback) {
          if(typeof _callback === "function") {
            if(this.sprite != null && this.sprite.ani != null) _callback(this.sprite.ani);
          }
        },
  
        getAniCount: function(_callback) {
          if(typeof _callback === "function") {
            _callback(this.aniID);
          }
        },
  
        changeAni: function(_name) {
          _changeAni.call(this, _name);
        },
  
        nextAni: function() {
          if(this.aniList != null && this.aniList.length > 1) {
            this.aniID = (this.aniID+1)%this.aniList.length;
            _changeAni.call(this, this.aniList[this.aniID].name);
          }
        },
  
        // addAni: 애니메이션 개체 추가. options.fileList 권장 (안쓰는게 좋음)
        addAni: function(_o) {
          let source = _o.source ? _o.source : this.options.source;
          let file = _o.file;
          let total = _o.total;
  
          let path = `${_washPath.call(this, source)}/${_washPath.call(this, file)}`;
          if(this.options.useRootPath) path = `${FrameWork.rootPath}${path}`;
  
          let id = _addAni.call(this, path, total);
          this.sprite.addAni(
            this.aniList[id].name,
            this.aniList[id].url,
            this.aniList[id].total
          );
  
          if(typeof _o.callback === "function") {
            _o.callback(this.aniList[id]);
          }
        },
  
        // renew: 기존 애니메이션을 모두 정리하고 해당 애니메이션으로 교체 (안쓰는게 좋음)
        renew: function(_o) {
          let source = _o.source ? _o.source : this.options.source;
          let file = _o.file;
          let total = _o.total;
          let w = _o.width || $(this.p5.canvas).width();
          let h = _o.height || $(this.p5.canvas).height();
          let path = `${_washPath.call(this, source)}/${_washPath.call(this, file)}`;
          if(this.options.useRootPath) path = `${FrameWork.rootPath}${path}`;
  
          // clear
          _clear.call(this);
  
          // init
          _addAni.call(this, path, total);
          _initCanvas.call(this, w, h);
        },
  
        destroy: function () {
          _clear.call(this);
          this.p5 = null;
        }
      });
    })();
  
    SequenceP5.DEFAULT = {
      source: "",
      fileList: null,
      file: null,
      name: "",
      padNum: 4,
      fileName: "png",
      totalFrames: 0,
      fps: 60,
      area: null,
      width: 0,
      height: 0,
      isFit: true,
      loop: false,
      autoPlay: false,
          useRootPath: true,
      usePreload: false
    };
    SequenceP5.selector = "p5play";
  
    function Plugin(_option, _params) {
      let _dataKey = SequenceP5.selector;
  
      return this.each(function () {
        var $this = $(this);
        var data = $this.data(_dataKey);
        var options = $.extend(
          {},
          SequenceP5.DEFAULT,
          typeof _option == "object" && _option
        );
  
        if (!data || typeof data == "string")
          $this.data(_dataKey, (data = new SequenceP5($this, options)));
        if (typeof _option == "string") data[_option](_params);
      });
    }
  
    window.p5Util = p5Util;
    window.SequenceP5 = SequenceP5;
    $.fn.p5play = Plugin;
    $.fn.p5play.Constructor = SequenceP5;
  
  })(jQuery);