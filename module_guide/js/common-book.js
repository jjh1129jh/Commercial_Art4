
(function ($){
    'use strict';

    var wrap = FrameWork.wrapElement;
    var html = '<div id="common-ok-audio" class="audio-control" data-audio-control="src: \'./media/feed_ok.mp3\'"></div>\
                <div id="common-no-audio" class="audio-control" data-audio-control="src: \'./media/feed_no.mp3\'"></div>';
    

    // 프레임워크 before start
    $(window).on("framework-before-start", function () {
        // 공통 html 생성
        $(wrap).append( html );
    });

    // 프레임워크 start
    $(window).on("framework-start", function () {

        // 모든 드래그, 선긋기 ui 성공, 종료시
        $(wrap+" *[data-draggable], "+wrap+" *[data-drawline], "+wrap+" *[data-quiz-choice]").on("success.common finish.common", function (){
            $("#common-ok-audio").audioControl("stop");
            $("#common-ok-audio").audioControl("play");
        });

        // 모든 드래그, 선긋기 ui 실패시
        $(wrap+" *[data-draggable], "+wrap+" *[data-drawline], "+wrap+" *[data-quiz-choice]").on("failed.common", function (){
            $("#common-no-audio").audioControl("stop");
            $("#common-no-audio").audioControl("play");
        });
    });

    // 프레임워크 destroy
    $(window).on("framework-destroy", function () {
        $(wrap+" *[data-draggable], "+wrap+" *[data-drawline]").off("success.common failed.common finish.common");
    });

})(jQuery);





