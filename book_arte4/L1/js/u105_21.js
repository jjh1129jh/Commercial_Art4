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
                   
        },
        update: function () {},
        destroy: function () {
            
        }
    }
});