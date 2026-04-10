Ex.GuideJS = {
	
	init : function(){
		
		console.log(Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+" 특화자료 시작!... ");
		
		$("#page_guide").addClass(Ui.bookcode);
	
	},
	
	start : function(){
		//alert(1);
		$("#page_guide>div:last>header>h3").html(Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+" <em>초등학교(3~4학년군)</em>");
		
		this.eventHandler();
	},
	
	resetTab : function(idx){		
		console.log( (idx+1)+"번째 탭 클릭시 재설정 내용" );
		
		//섹션별 스크립트 실행.
		switch (idx){
			
			case 1 : {
				
				
				break;
			}
			case 2 : {
				
				
				break;
			}			
			case 3 : {

				
				break;
			}			
			case 4 : {

				
				break;
			}	
			
			default :{
			
			
			}
			
		}

		
	},
	
	eventHandler : function(){
		
		//탭/내용박스 - 이벤트 핸들러
		$("#page_guide>div:last>div>ul>li>button").off("click").on("click", function(){
			var idx = $("#page_guide>div:last>div>ul>li>button").index(this);
			$("#page_guide>div:last>div>ul>li").removeClass("on").eq(idx).addClass("on");
			$("#page_guide>div:last>div>section").removeClass("on").eq(idx).addClass("on");
			
			Ex.GuideJS.resetTab(idx);
			
		});
		
		$("#page_guide>div:last>div>ul>li>button").eq(0).click();
		
	}
	
	
}

Ex.GuideJS.init();
