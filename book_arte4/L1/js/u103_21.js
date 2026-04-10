FrameWork.regist(function () {
    return {
        importJS: ['comm/js/common.js'],
        beforeStart: function () {},
        start: function () {
            $(".video-play-btn").off().on(click, function(){
                window.open('https://www.youtube.com/watch?v=pP2o5v1OZZI', '_blank').focus();
            });
        },
        update: function () {},
        destroy: function () {
            
        }
    }
});