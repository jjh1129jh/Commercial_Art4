FrameWork.regist(function () {
    return {
        importJS: ['comm/js/common.js'],
        beforeStart: function () {},
        start: function () {
            // 탭 페이지 - .page-content 단위로 사용
            var tabList = document.querySelectorAll('.page-content');
            tabList.forEach( ( tab ) => {
                setShowAnsEvent($(tab), $(tab.querySelector('.btnShowAns')));
            })

        },
        update: function () {},
        destroy: function () {
            
        }
    }
});