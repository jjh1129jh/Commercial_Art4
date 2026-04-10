FrameWork.regist(function () {
    return {
        importJS: ['comm/js/common.js'],
        beforeStart: function () {},
        start: function () {

            // 슬라이드 별로 체크 - swiper-slide
            var tabList = document.querySelectorAll('.page-content');
            tabList.forEach( ( tab ) => {
                setShowAnsEvent($(tab), $(tab.querySelector('.btnShowAns')));
            })

            // 체크 확인 취소만 
            $('.btnShowAns').bind('click', function () {
                var target = $(this).closest('.page-content').find('.target-wrap');
                var togg = $(this).hasClass('answer-btn');
                if (togg) {
                    target.find('.ans-circle').removeClass('show');
                    target.find('.ans-circle').css({ display: 'none'});
                } else {
                    target.find('.ans-circle').addClass('show');
                    target.find('.ans-circle').css({ display: ''});
                }
                
            });
            
        },
        update: function () {},
        destroy: function () {
            
        }
    }
})