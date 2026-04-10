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
            $('#content1 .checkAns').on(click, function(e){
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

            $('#content2 .answer-btn').on(click, function(){
                if($(this).hasClass("reset-btn")){
                    console.log("씨발")
                    $("#content2 .ans").addClass("red")
                    $("#content2 .ans").css("pointer-events","none")
                }else{
                    console.log("항")
                    $("#content2 .ans").removeClass("red")
                    $("#content2 .ans").css("pointer-events","auto")
                }
            });
            $('#content2 .ans1').on(click, function(){
                if($(this).hasClass("red")){
                    $("#content2 .ans1").removeClass("red")
                }else{
                    $("#content2 .ans1").addClass("red")
                    finish()
                }
            });
            $('#content2 .ans2').on(click, function(){
                if($(this).hasClass("red")){
                    $("#content2 .ans2").removeClass("red")
                }else{
                    $("#content2 .ans2").addClass("red")
                    finish()
                }
            });
            $('#content2 .ans3').on(click, function(){
                if($(this).hasClass("red")){
                    $("#content2 .ans3").removeClass("red")
                }else{
                    $("#content2 .ans3").addClass("red")
                    finish()
                }
            });
            $('#content2 .ans4').on(click, function(){
                if($(this).hasClass("red")){
                    $("#content2 .ans4").removeClass("red")
                }else{
                    $("#content2 .ans4").addClass("red")
                    finish()
                }
            });
            function finish() {
                if($("#content2 .ans1").hasClass("red") && $("#content2 .ans2").hasClass("red") && $("#content2 .ans3").hasClass("red") && $("#content2 .ans4").hasClass("red")){
                    $(".btnShowAns").removeClass("answer-btn")
                    $(".btnShowAns").addClass("active")
                    $(".btnShowAns").addClass("reset-btn")
                }
            }
        },
        update: function () {},
        destroy: function () {
            
        }
    }
});

