/*** 페이지 관리 ***/

var pageManager = pageManager || (
  function() {
    return {
      load: function(_url, _wrap, _callback, _error) {
        $.ajax({
          url: _url,
        }).done(function(code) {
          $(_wrap).empty().append(code);
          if(typeof _callback === "function") _callback();
        }).fail(function (xhr, status, errorThrown) {
          $(_wrap).html("오류가 발생했다.<br>")
            .append("오류명: " + errorThrown + "<br>")
            .append("상태: " + status);
          if(typeof _error === "function") _error();
        }).always(function (xhr, status) {
          console.log("pageManager: ajax 처리 완료, url=", _url);
        });
      }
    }
  }
)();