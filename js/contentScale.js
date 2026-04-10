var main_size = {w:1920, h:1080};
var scale_left;
var scale_top;
var isIPad = navigator.userAgent.match(/iPad/i) != null;
if( typeof contentWrapper === "undefined" || !contentWrapper ) {
    var contentWrapper = {};
    contentWrapper.scale = 0;
	contentWrapper.old_w = 0;
    contentWrapper.old_h = 0;
    contentWrapper.resize = function() {
        var iframe = $( "#viewerFrame" );
        if( iframe[0] ) {
            
        }else {
    
            var win_width = $( window ).width();
            var win_height = $( window ).height();
            var scale = 1;
            if(  win_width > win_height ) {
                if( (win_height / win_width) > ( main_size.h / main_size.w)  )
                    scale =  win_width / main_size.w;
                else scale = win_height / main_size.h;
                
                scale = scale + scale*0;
            }else {
                if( (win_height / win_width) > ( main_size.h / main_size.w)  )
                    scale =  win_width / main_size.w;
                else scale = win_height / main_size.h;
            }       

            if( contentWrapper.old_w !== win_width|| contentWrapper.old_h !==  win_height ) {

                scale_top = ((  win_height -  main_size.h*scale ) / 2);
                scale_left = (( win_width -  main_size.w*scale ) / 2);
                contentWrapper.scale = scale;
                $( "#wrap" ).css( {
                    "position": "fixed",
                    "top": "0px", 
                    // "top": scale_top, 
                    "left": scale_left,
                    "transform-origin": "0% 0%",
                    // "transition": "0.5s all linear",
                    "transform" : "scale(" + scale + ")",
                    "display": "inline"
                    //"overflow":"hidden"
                });
        
                contentWrapper.old_w = win_width;
                contentWrapper.old_h = win_height;
            }
        }
            
    }
    contentWrapper.init = function() {
           // setInterval( contentWrapper.resize , 500 );
        }
        
        contentWrapper.getScale = function() {
            return contentWrapper.scale;
        }
}

$(function(){
    $("#wrap").css({ "display": "none" });
    setTimeout(function () { contentWrapper.resize(); }, 500);
    $(window).on('resize', function () {
        contentWrapper.resize();
    });
});


jQuery.fn.cssNumber = function (prop) {
    var v = parseInt(this.css(prop), 10);
    return isNaN(v) ? 0 : v;
};

function getScale(){
    return contentWrapper.getScale();
}