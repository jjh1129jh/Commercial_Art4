FrameWork.regist(function () {
    return {
        importJS: ['comm/js/common.js'],
        beforeStart: function () {},
        start: function () {
                  
            $(".cbtn") .on(click, function(){
                $(".boxarea").show()
                $(".swiper-pagination").hide()
            });
            $(".ebtn") .on(click, function(){
                $(".boxarea").hide()
                $(".swiper-pagination").show()
            });
            $(".cbtn2") .on(click, function(){
                $(".boxarea2").show()
                $(".swiper-pagination").hide()
            });
            $(".ebtn2") .on(click, function(){
                $(".boxarea2").hide()
                $(".swiper-pagination").show()
            });
        },
        update: function () {},
        destroy: function () {
            
        }
    }
});