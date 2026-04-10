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

            // 체크 확인 취소만 
            $('.checkAns').on(click, function(e){
                console.log('vvvv')
                var checkAns = $(this).data('checked');
                var checkedArray = checkAns.split(',').map(id => id.trim());
                var togg = $(this).hasClass('active');
                
                if (togg) {
                    checkedArray.forEach(function (id) {
                        $('#' + id).prop('checked', true);
                    });
                } else {
                    checkedArray.forEach(function (id) {
                        $('#' + id).prop('checked', false);
                    });
                }
            });
        },
        update: function () {},
        destroy: function () {
            
        }
    }
});