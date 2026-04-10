//window.APP = true;
//자료실 객체  Ver.20201121
var Pds = {
	
	files : null,			//pds.json 메타파일 로드
	
	started : false,
	
	Lno : 1,
	Lno2 : 1,
	uno : 1,
	
	//ABC 과목별 셀값의 변동에 따른 폭갑 조정용 변수.(20201117)
	spanRowStyle : ' style="width:450px"',
	unoRowStyle : ' style="width:100px"',
	titleRowStyle : ' style="width:450px"',
	folderRowStyle : ' style="width:200px"',
	addRemained : 1404,					//총 Rows 합산 Width PX
	addRowStyle : null,						//공통 셀폭값 지정.(20201117)
	
	init : function(){
		
		Ui.getMeta({ 
			"url" : Ui.bookURL+"/comm/meta/pds.json",
			"trg" : "pds",
			"comment" : "학습자료실"
		});
		

		
		//이벤트핸들러 초기 실행.
		Pds.resetEventHandeler();

		//총론 버튼
		let code = "3-1";
		switch(Ui.bookcode) {
			case "mat32" : code = "3-2"; break;
			case "mat41" : code = "4-1"; break;
			case "mat42" : code = "4-2"; break;
			default : code = "3-1"; break;
		}
		
		$(".btn_intro").on("click", function(e) {
			let file = `(${code})${$(this).attr("value")}`;
			let link = `./${Ui.bookURL}/comm/pds_data/${file}`;

			if(window.APP) window.APP.openFile(link);
			else $(document.createElement("a")).prop({'href': link, 'download': file })[0].click();
		});
	},
	
	goLecture : function(mcode){
		

		$("#page_pds>section>div>ul.pds_tab_btn li").off("click").on("click", function(){					
			var tab_idx = $(this).index();
			$("#page_pds>section>div>ul.pds_tab_btn li").removeClass("on");
			$(this).addClass("on");
			
			$("#page_pds>section>div>.pds_tab_list").removeClass("active").eq(tab_idx).addClass("active");
			
		});


		$("button").on(click, function(){
			console.log($(this).attr("class"));
			let type = $(this).attr("class");


			if(!type) return;
			//차시별 파일 경로, 다운로드 구현
			let filename = $(this).text()+"."+type;
			if(mcode){
				Lno = Math.floor(mcode/1000);
			}

			let this_a;
			let link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/" + filename;
			console.log(filename + " : " + mcode   + ": -------   " +  "./"+Ui.bookURL+"/L"+Lno+"/pds_data/");

			switch(type){
				case "hwp":

				this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': filename })[0].click();

				break;
				case "pptx":
				case "ppt":

				this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': filename })[0].click();

				break;
				case "pdf":

				this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': filename })[0].click();

				break;
				case "zip":

				this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': filename })[0].click();

				break;
				case "mp4":
					link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/media/mp4/" + filename;
					//Pds.videoOpen(link,filename);
					this_a = document.createElement("a");	
					$(this_a).prop({'href': link, 'download': filename })[0].click();
				break;
				case "mp3":

					link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/mp3/" + filename;
					console.log(link);
					this_a = document.createElement("a");	
					$(this_a).prop({'href': link, 'download': filename })[0].click();

				break;

			}
		});

		return;
		console.log("mcode", mcode);
		console.log("------",Pds.Lno)
		if(!this.started){  //최초 1회 실행..
			
			if(Ui.isMidDan){//중단원 있는 경우
				if(Ui.sampleDan !="") mcode=(Ui.sampleDan*1000)+100;
				$("#page_pds>header>button.menu_list:hidden").show();	
				var ul_tab = $("#page_pds>section>ul.tab");
				//상단부 대단원 설렉트바 초기 목록화
				var Lec_li_tag = "";
				$.each( Ebk.Menus, function(idx, Lec){
					
					if(Lec){
						var v_mcode = (idx*1000)+100;
						var class_on = "";
						if(idx == Pds.Lno){
							class_on = ' class="on"';
						} 
						if(Ui.sampleDan !=""){
							if(idx != Ui.sampleDan){
								class_on += " notSample";
							}
						}
						//if(class_on!="") class_on = ' class="'+class_on+'"';
						Lec_li_tag += '<li'+class_on+'><button value="'+v_mcode+'">'+Lec[0].title+'</button></li>';
					}
					
				});
				console.log(Lec_li_tag);
				$("#page_pds>header>ol").html(Lec_li_tag);
				
				//이벤트 핸들러 초기 정의.(사회 대단원 설렉트바 메뉴)
				$("#page_pds>header>ol>li>button").off("click").on("click", function(){
					$("#page_pds>header>button.menu_list").click();
					Pds.goLecture(this.value);
				});
				//핸들러 초기 정의.(단원 탭 클릭 이벤트 )
				$(ul_tab).find(">li").off("click").on("click", function(){
					$(this).parent().children().removeClass("on");
					$(this).addClass("on");
					var tab_idx = $(ul_tab).find(">li").index(this);
					
					Pds.resetList(tab_idx);
					
					//단원공통자료  value 설정.
					$("#page_pds>div:last>section>div:first>footer button").val( Pds.Lno );
					
				});
				//지도자료 평가자료 탭 버튼	
				$("#page_pds>section>div>ul.pds_tab_btn li").off("click").on("click", function(){					
					var tab_idx = $(this).index();
					$("#page_pds>section>div>ul.pds_tab_btn li").removeClass("on");
					$(this).addClass("on");
					
					$("#page_pds>section>div>.pds_tab_list").removeClass("active").eq(tab_idx).addClass("active");
					
				});
				
			}else{
			
				$("#page_pds>div:last>header>button.menu_list").hide();
				
				//과목, 학년, 학기 표시			
				$("#page_pds>header>h4>span").text( Ui.sbj_ref[ Ui.sbj_code ]+" "+Ui.grade+"-"+Ui.semester);
				var ul_tab = $("#page_pds>section>ul.tab");
				
				//단원탭 목록화
				var li_tag = "";
				var add_class = "";
				for(var i=0; i<Ebk.Menus.length; i++){
					//console.log(Ebk.Menus[i]);
					if( Ebk.Menus[i] ){
						if(Ui.sampleDan !=""){
							if(i != Ui.sampleDan){
								add_class = 'class="notSample"';
							}else{
								add_class = "";
							} 
						}
						li_tag += '<li '+add_class+'><button>'+Ebk.Menus[i][0]+'</button></li>';
					}
				}
				$(ul_tab).html(li_tag);
				
				//핸들러 초기 정의.(단원 탭 클릭 이벤트 )
				$(ul_tab).find(">li").off("click").on("click", function(){
					$(this).parent().children().removeClass("on");
					$(this).addClass("on");
					var tab_idx = $(ul_tab).find(">li").index(this);
					
					Pds.resetList(tab_idx);
					
					//단원공통자료  value 설정.
					$("#page_pds>div:last>section>div:first>footer button").val( Pds.Lno );
					
				});
				//지도자료 평가자료 탭 버튼	
				$("#page_pds>section>div>ul.pds_tab_btn li").off("click").on("click", function(){
					alert();
					var tab_idx = $(this).index();
					$("#page_pds>section>div>ul.pds_tab_btn li").removeClass("on");
					$(this).addClass("on");
					
					$("#page_pds>section>div>.pds_tab_list").removeClass("active").eq(tab_idx).addClass("active");
					
				});
			}	
			this.started = true;
		}
		
		this.resetTitle(0);

	},
	
	resetTitle : function(mcode){
		
		return;

		console.log(":::" + mcode)

		if(mcode){
			this.Lno = Math.floor(mcode/1000);
			this.Lno2 = Math.floor((mcode%1000)/100);
			this.uno = mcode%100;
		}
		
		//console.log(Ebk.Menus);
		
		//단원공통자료  value 설정.
		$("#page_pds>div:last>section>div:first>footer button").val( Math.floor(mcode/1000) );
			
		if(Ui.isMidDan){//중단원 있는 경우
			//대단원 표시
			$("#page_pds>header>h2").text( Ebk.Menus[this.Lno][0].title );
			
			//대단원 목차 On표시.(설렉트바)
			$("#page_pds>header>ol>li").removeClass("on").eq(this.Lno-1).addClass("on");
			
			//탭바 중단원 목록화
			var li_tag="";
			for(var i=0; i<Ebk.Menus[this.Lno][0].title2.length; i++){				
				li_tag += '<li><button>'+Ebk.Menus[this.Lno][0].title2[i][0]+'</button></li>';
			}
			console.log(li_tag);
			$("#page_pds>section>ul.tab").html(li_tag);
			
			//탭 클릭 이벤트 핸들러 재 정의.
			$("#page_pds>section>ul.tab>li").off("click").on("click", function(){
				
				$(this).parent().children().removeClass("on");
				$(this).addClass("on");
				
				var tab_idx = $("#page_pds>section>ul.tab>li").index(this);
				Pds.resetList(tab_idx);
				
			});			
			
			//현재 중단원 탭  선택.
			$("#page_pds>section>ul.tab>li").eq(this.Lno2-1).click();
		}else{
			//현재 단원 탭  선택.
			var click_idx = this.Lno;
			if(Ui.sampleDan !="") click_idx = Ui.sampleDan; 
			
			if(Ui.sbj_code=="mat") --click_idx;
			
			$("#page_pds section>ul.tab>li").eq(click_idx).click();	
		}
	},
	
	resetList : function(tab_idx){
		
		return;

		if(!tab_idx) tab_idx = 0;
		
		var file_tag = '';
		var file_tag2 = '';
		var skip_uno = false;		
		var tr_cnt = 0;
		
		//열기 저장 버튼 reset	
		$(Pds.now_pop_down).closest("#page_pds").find(".list").removeClass("active");
		Pds.now_pop_down = null;
		
		if(Ui.isMidDan){//중단원 있는 경우
			Pds.Lno2 =tab_idx+1;
			console.log(Ebk.Menus[ Pds.Lno ][0].title2[tab_idx][1]);
			var start_uno = Ebk.Menus[ Pds.Lno ][0].title2[tab_idx][1];
			var end_uno = Ebk.Menus[ Pds.Lno ][0].title2[tab_idx][2]; 
			var skip_unit = "";

			for( var ui=start_uno; ui<= end_uno ; ui++) {
				
				var Unit = Ebk.Menus[ Pds.Lno ][ui];
				var Files = Pds.files[ Pds.Lno ][ui];
				
				if( Unit && Files ) { 
					++tr_cnt;
					var this_uno = Files.mcode%100;
					var uno_str = this_uno;
					if(skip_uno){
						uno_str = (this_uno-1)+"~"+this_uno;
						skip_uno = false;
					}
					
					file_tag += '<tr>';
					file_tag += '<td>'+skip_unit+this_uno+'차시</td>';				
					
					file_tag += '<td>';
					if(Files.class1) file_tag +=  this.getButtonLink( Files.mcode, Files.class1, "수업 지도안"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.class2) file_tag +=  this.getButtonLink( Files.mcode, Files.class2, "수업 피피티(PPT)"); 				
					file_tag += '</td>';

					if(ui==first_uno)	{					
						file_tag += '<td rowspan="'+rows+'">';
						if(Lec_files.check) file_tag +=  this.getButtonLink( Lcode, Lec_files.check, "수학 교과 역량<br/>체크리스트"); 				
						file_tag += '</td>';
					}
					file_tag += '<td>';
					if(Files.eval_sheet1) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet1, "교사용 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.eval_sheet2) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet2, "자기 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.eval_sheet3) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet3, "동료 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.ebook) file_tag +=  this.getButtonLink( Files.mcode, Files.ebook, "수학"); 				
					file_tag += '</td>';

					file_tag += '<td>';
					if(Files.sbook) file_tag +=  this.getButtonLink( Files.mcode, Files.sbook, "수학익힘"); 				
					file_tag += '</td>';

					file_tag += '<td>';
					if(Files.guidebook) file_tag +=  this.getButtonLink( Files.mcode, Files.guidebook, "수학 지도서"); 				
					file_tag += '</td>';
					
					if(ui==first_uno)	{
						file_tag += '<td rowspan="'+rows+'">';
						if(Lec_files.materials) file_tag +=  this.getButtonLink( Lcode, Lec_files.materials, "준비할<br/>교구, 준비물"); 				
						file_tag += '</td>';
					}
					file_tag += '</tr>';


					//탭2
					file_tag2 += '<tr>';
					file_tag2 += '<td>'+skip_unit+this_uno+'차시</td>';				
					
					file_tag2 += '<td>';
					if(Files.work1) file_tag2 +=  this.getButtonLink( Files.mcode, Files.work1, "형성 평가<br/>1회"); 
					if(Files.work2) file_tag2 +=  this.getButtonLink( Files.mcode, Files.work2, "형성 평가<br/>2회"); 								
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.eday_work1) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work1, "매일 학습<br/>연산"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.eday_work2) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work2, "매일 학습<br/>보충"); 				
					file_tag2 += '</td>';
					
					file_tag2 += '<td>';
					if(Files.eday_work3) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work3, "매일 학습<br/>기본"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.essay) file_tag2 +=  this.getButtonLink( Files.mcode, Files.essay, "서술형"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.sbook_work) file_tag2 +=  this.getButtonLink( Files.mcode, Files.sbook_work, "수학익힘<br/>유사 문제"); 				
					file_tag2 += '</td>';

					if(ui==first_uno)	{
						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.basic_sheet1) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.basic_sheet1, "단원 평가<br/>기본 1회")+'</p>'; 
						if(Lec_files.basic_sheet2) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.basic_sheet2, "단원 평가<br/>기본 2회")+'</p>'; 								
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.add_sheet1) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.add_sheet1, "단원 평가 <br/>보충 1회")+'</p>'; 
						if(Lec_files.add_sheet2) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.add_sheet2, "단원 평가 <br/>보충 2회")+'</p>'; 								
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.advan_sheet) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.advan_sheet, "단원 평가<br/>실력"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.jindan_sheet) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.jindan_sheet, "진단 평가"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.re_learn) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.re_learn, "다시<br/>알아보기"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.add_learm) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.add_learm, "더<br/>알아보기"); 				
						file_tag2 += '</td>';
					}	
									
					
					file_tag2 += '</tr>';
					
					skip_unit = "";
					
				}
				else if(skip_unit =="" ) skip_unit = ui+"~";
			}
				
			
			
			//사회 중단원 자료 설정(20201117)
			//"#page_pds>div:eq(1)>section>div>footer>div>button.only_soc").eq(0).text("단원"+Pds.Lno+" 중단원"+Pds.Lno2+" 자료");
			// $("#page_pds>div:last>section>div:first>footer button.soc").val( Pds.Lno+"_"+Pds.Lno2 );			
			// $("#page_pds>div:last>section>div:first>article>table>tbody").html(file_tag).animate({scrollTop:0},300);	
			$("#page_pds> section>div:first>.pds_tab_list:nth-child(1) table>tbody").html(file_tag).animate({scrollTop:0},300);
			$("#page_pds> section>div:first>.pds_tab_list:nth-child(2) table>tbody").html(file_tag2).animate({scrollTop:0},300);
			
			if($("#page_pds> section>div:first>.pds_tab_list:nth-child(1) table>tbody tr").length>=12) $("#page_pds> section>div:first table").addClass("overflow");

		}else{//


			Pds.Lno = tab_idx + 1;
										
			var first_uno = null; //any소스에서만 사용변수. 첫차시 번호
			var skip_unit = "";

			
			console.log(">>>> " + Pds.Lno)

			$("#page_pds> section>div:first table").attr("class","").addClass("dan"+Pds.Lno);
			if(!Ebk.Menus[ Pds.Lno ]) return false;
				 
			
			for( var ui=1; ui<= Ebk.Menus[ Pds.Lno ].length; ui++) {
				++tr_cnt;
				
				var Unit = Ebk.Menus[ Pds.Lno ][ui];
				var Files = Pds.files[ Pds.Lno ][ui];
				
				if( Unit && Files ) { 
					
					if(!first_uno) first_uno = ui;//any소스에서만 사용변수. 첫차시 번호
					
					var this_uno = Files.mcode%100;
					//var uno_str = this_uno;

					var Lec_files =  Pds.files[ Pds.Lno ][0];
					var Lcode = Pds.Lno*1000;	
					var rows = (Ebk.Menus[ Pds.Lno ].length-1);
					var page_len_str = "";//교과서
					var spage_len_str = "";//익힘
					
					var chasi_name = Unit[0][0]; //차시명

					if(Unit[3]) chasi_name = Unit[3]; 				
					
					// if(Unit[1].length>1) page_len_str = '<div><span class="math"></span> '+Unit[1][0] + "~"+Unit[1][1]+"쪽</div>";
					// else page_len_str = '<div><span class="math"></span> '+Unit[1][0]+"쪽</div>";

					// if(Unit[2]){
					// 	if(Unit[2].length>1) spage_len_str = '<div><span class="workbook"></span> '+Unit[2][0] + "~"+Unit[2][1]+"쪽</div>";
					// 	else spage_len_str = '<div><span class="workbook"></span> '+Unit[2][0]+"쪽</div>";
					// }
					
					console.log(skip_unit+this_uno);

					file_tag += '<tr>';
					file_tag += '<td>'+skip_unit+this_uno+'차시</td>';				
					
					file_tag += '<td>';
					if(Files.class1) file_tag +=  this.getButtonLink( Files.mcode, Files.class1, "수업 지도안"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.class2) file_tag +=  this.getButtonLink( Files.mcode, Files.class2, "수업 피피티(PPT)"); 				
					file_tag += '</td>';

					if(ui==first_uno)	{					
						file_tag += '<td rowspan="'+rows+'">';
						if(Lec_files.check) file_tag +=  this.getButtonLink( Lcode, Lec_files.check, "수학 교과 역량<br/>체크리스트"); 				
						file_tag += '</td>';
					}
					file_tag += '<td>';
					if(Files.eval_sheet1) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet1, "교사용 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.eval_sheet2) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet2, "자기 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.eval_sheet3) file_tag +=  this.getButtonLink( Files.mcode, Files.eval_sheet3, "동료 평가지"); 				
					file_tag += '</td>';
					
					file_tag += '<td>';
					if(Files.ebook) file_tag +=  this.getButtonLink( Files.mcode, Files.ebook, "수학"); 				
					file_tag += '</td>';

					file_tag += '<td>';
					if(Files.sbook) file_tag +=  this.getButtonLink( Files.mcode, Files.sbook, "수학익힘"); 				
					file_tag += '</td>';

					file_tag += '<td>';
					if(Files.guidebook) file_tag +=  this.getButtonLink( Files.mcode, Files.guidebook, "수학 지도서"); 				
					file_tag += '</td>';
					
					if(ui==first_uno)	{
						file_tag += '<td rowspan="'+rows+'">';
						if(Lec_files.materials) file_tag +=  this.getButtonLink( Lcode, Lec_files.materials, "준비할<br/>교구, 준비물"); 				
						file_tag += '</td>';
					}
					file_tag += '</tr>';


					//탭2
					file_tag2 += '<tr>';
					file_tag2 += '<td>'+skip_unit+this_uno+'차시</td>';				
					
					file_tag2 += '<td>';
					if(Files.work1) file_tag2 +=  this.getButtonLink( Files.mcode, Files.work1, "형성 평가<br/>1회"); 
					if(Files.work2) file_tag2 +=  this.getButtonLink( Files.mcode, Files.work2, "형성 평가<br/>2회"); 								
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.eday_work1) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work1, "매일 학습<br/>연산"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.eday_work2) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work2, "매일 학습<br/>보충"); 				
					file_tag2 += '</td>';
					
					file_tag2 += '<td>';
					if(Files.eday_work3) file_tag2 +=  this.getButtonLink( Files.mcode, Files.eday_work3, "매일 학습<br/>기본"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.essay) file_tag2 +=  this.getButtonLink( Files.mcode, Files.essay, "서술형"); 				
					file_tag2 += '</td>';

					file_tag2 += '<td>';
					if(Files.sbook_work) file_tag2 +=  this.getButtonLink( Files.mcode, Files.sbook_work, "수학익힘<br/>유사 문제"); 				
					file_tag2 += '</td>';

					if(ui==first_uno)	{
						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.basic_sheet1) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.basic_sheet1, "단원 평가<br/>기본 1회")+'</p>'; 
						if(Lec_files.basic_sheet2) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.basic_sheet2, "단원 평가<br/>기본 2회")+'</p>'; 								
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.add_sheet1) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.add_sheet1, "단원 평가 <br/>보충 1회")+'</p>'; 
						if(Lec_files.add_sheet2) file_tag2 +=  '<p>'+this.getButtonLink( Lcode, Lec_files.add_sheet2, "단원 평가 <br/>보충 2회")+'</p>'; 								
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.advan_sheet) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.advan_sheet, "단원 평가<br/>실력"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.jindan_sheet) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.jindan_sheet, "진단 평가"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.re_learn) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.re_learn, "다시<br/>알아보기"); 				
						file_tag2 += '</td>';

						file_tag2 += '<td rowspan="'+rows+'">';
						if(Lec_files.add_learm) file_tag2 +=  this.getButtonLink( Lcode, Lec_files.add_learm, "더<br/>알아보기"); 				
						file_tag2 += '</td>';
					}	
									
					
					file_tag2 += '</tr>';
					
					skip_unit = "";
					
				}
				else if(skip_unit =="" ) skip_unit = ui+"~";
				//else skip_uno = true;
				

			}
			$("#page_pds> section>div:first>.pds_tab_list:nth-child(1) table>tbody").html(file_tag).animate({scrollTop:0},300);
			$("#page_pds> section>div:first>.pds_tab_list:nth-child(2) table>tbody").html(file_tag2).animate({scrollTop:0},300);
			
			if($("#page_pds> section>div:first>.pds_tab_list:nth-child(1) table>tbody tr").length>=12) $("#page_pds> section>div:first table").addClass("overflow");

			// 프로젝트인 경우 예외 처리
			if(tab_idx == 6) {
				$("#page_pds>section>div>ul.pds_tab_btn li").removeClass("on");
				$("#page_pds>section>div>ul.pds_tab_btn li").eq(0).addClass("on");
				$("#page_pds>section>div>ul.pds_tab_btn li").eq(1).hide();
				$("#page_pds>section>div>.pds_tab_list").removeClass("active");
				$("#page_pds>section>div>.pds_tab_list:nth-child(1)").addClass("active");
			}
			else {
				$("#page_pds>section>div>ul.pds_tab_btn li").eq(1).show();
			}
		}	
	},	

	//추가자료 가변성 리턴값 함수(ABC만 해당..) 20201117
	getRows : function(Files, style_str, tr_cnt){
		
		return;
		var file_tag = '';
		
		
		//추가 자료(과목별 가변형_PDS.addRows 참고) 20201117
		$.each( Pds.addRows.now, function(idx, Row) { //파일이 복수일때..
		
			file_tag += '<td'+style_str+'>';
			
			//console.log("Files[Row.key]:", Files[Row.key]);
			
			if(Files[Row.key]) { //Row 데이터가 없으면 제외.
			
				if( Array.isArray(Files[Row.key]) && Files[Row.key].length>1 ){
					
					var  tr_style_tag = '';
					var first_type = null;
					
					if(tr_cnt>5) tr_style_tag = ' style="top:-187px;"';
				
					var ul_tag = '<ul'+tr_style_tag+'><li class="header"><button class="close" onclick="$(this).parent().parent().prev().click();"></button></li>';
					
					for(var ai = 0; ai<Files[Row.key].length; ai++){
						
						//console.log(typeof  Files[Row.key][ai] );
						
						//소스파일_file 여부 조사 (다운로드명과 소스파일명이 다를경우..)20201117
						if(typeof  Files[Row.key][ai] === 'object'){
							var trg_file = Files[Row.key][ai].file.split(".");
							var trg_name = Files[Row.key][ai].name;
						}
						else {
							var trg_file =Files[Row.key][ai].split(".");
							var trg_name =  trg_file[0];
						}
						
						if(!first_type) {
							first_type = trg_file;
							first_type[2] = trg_name;
						}
					
						if(window.APP){
							var popBtn = '<div class="list"><button data-idx="1" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Open</button><button data-idx="2" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Down</button></div>';
							//ul_tag += '<li><button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.popDownSelect(this);">'+trg_name+'</button>'+popBtn+'</li>';
							ul_tag += '<li><button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">'+trg_name+'</button></li>';
						}else{
							//console.log("first_type",first_type[1]);
							if(trg_file[1]=="mp4" && Ui.sbj_code=="soc"){
								var popBtn = '<div class="list"><button data-idx="1" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Open</button><button data-idx="2" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Down</button></div>';
								ul_tag += '<li><button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.popDownSelect(this);">'+trg_name+'</button>'+popBtn+'</li>';
							}else{
								ul_tag += '<li><button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">'+trg_name+'</button></li>';
							}
						}
					}
					ul_tag += '</ul>';	

					file_tag += '<button class="'+first_type[1]+' sub_list" value="" title="'+first_type[2]+'" onclick="Pds.popSubmenu(this);"></button>'+ul_tag;
					
				}
				else {
					
					var data = Files[Row.key];
					if(Array.isArray(Files[Row.key])) data = Files[Row.key][0];
					
					if(typeof  data === 'object'){
						var trg_file = data.file.split(".");
						var trg_name = data.name;
					}
					else {
						var trg_file = data.split(".");
						var trg_name = trg_file[0];
					}									
					//<div class="open">open</div><div class="down">down</div></div>
					if(window.APP){
						var popBtn = '<div class="list"><button data-idx="1" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Open</button><button data-idx="2" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Down</button></div>';
						//file_tag += '<button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.popDownSelect(this);"></button>'+popBtn;
						file_tag += '<button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);"></button>';
					}else{
						//console.log("trg_file[1]",trg_file[1]);
						if(trg_file[1]=="mp4" && Ui.sbj_code=="soc"){
							var popBtn = '<div class="list"><button data-idx="1" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Open</button><button data-idx="2" class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);">Down</button></div>';
							file_tag += '<button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.popDownSelect(this);"></button>'+popBtn;
						}else{
							file_tag += '<button class="'+trg_file[1]+'" value="'+Files.mcode+'_'+trg_file[0]+'" title="'+trg_name+'" onclick="Pds.down(this);"></button>';
						}
					}
				}
			}
			
			file_tag += '</td>';
			
		});
		
		return file_tag;
		
	},
	
	getButtonLink : function( mcode, filename, text ){
		
		if(text) var insert_text = text;
		else var insert_text = "";
		
		var file = filename.split(".");
		
		//return '<button class="'+file[1]+'" value="'+mcode+'_'+file[0]+'" title="'+file[0]+'" onclick="Pds.down(this);"><span>'+insert_text+'</span></button>';
		return '<button class="'+file[1]+'" value="'+mcode+'_'+file[0]+'" title="'+file[0]+'" onclick="Pds.down(this);"></button>';
	},
	
	now_pop : null,
	now_pop_down : null,
	popSubmenu : function(btn){
		//console.log("수업용PPT 서브메뉴 팝업", btn);
		if(Pds.now_pop == btn) {
			$(btn).parent().removeClass("on");
			Pds.now_pop = null;
		}
		else{
			$(Pds.now_pop).parent().removeClass("on");
			$(btn).parent().toggleClass("on");
			Pds.now_pop = btn;
		}
	},
	popDownSelect : function(btn){
		//console.log("다운 선택 팝업(다운,OPEN)", btn);
		if(Pds.now_pop_down == btn){
			$(btn).next().removeClass("active"); 
			Pds.now_pop_down = null;
		}else{
			$(Pds.now_pop_down).closest("#page_pds").find(".list").removeClass("active");			
			$(btn).next().toggleClass("active");
			Pds.now_pop_down = btn;				
		}
	},
	
	//폴더 오픈
	 openFolder : function(mcode, trg_folder){
		 
		 if(trg_folder == "Lec"){
			var Lno = mcode;
			var path = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/";			
			//console.log("단원폴더 path: ", path);	 
		 }
		 else if(trg_folder == "multi"){
			var Lno = mcode;
			if(Ui.sbj_code == "soc" || Ui.sbj_code == "sci"){
				var path = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/media/mp4/";			
			}else{
				var path = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/media/";			
			}
			//console.log("멀티미디어 폴더 path: ", path);
		 }
		 else if(trg_folder == "소리 음성 파일"){
			var Lno = mcode;
			var path = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/media/소리 음성 파일/";
			//console.log("소리 음성 파일 폴더 path: ", path);
		 }
		 else{
			var Lno = Math.floor(mcode/1000);
			var uno = Math.floor(mcode%100);
			var path = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/U"+uno+"/";			
			 //console.log("차시폴더 path: ", path);
		 }
		 
		 //실행 프레임웍 함수 호출.
		 if(window.APP) window.APP.openFolder(path);
		 
	 },
	
	//파일다운로드
	down : function(btn, is_sub, common ){		
		var link;
		var filename, down_name;
		
		if(is_sub) $(btn).parent().parent().prev().click(); //서브창 모드시  팝업닫기	

		if(!common){
			
			//차시별 파일 경로, 다운로드 구현
			filename = btn.value+"."+btn.className;
			var mcode = filename.split("_")[0];
			
			//console.log("filename", filename);
			filename = filename.replace(mcode+"_", ""); 
			down_name = filename;
			
			//소스파일명과 다운로드명이 달라야 할경우 타이틀명을 다운로드명으로 설정.
			if( filename.indexOf(btn.title+"."+btn.className) == -1 ) {	
				 down_name = btn.title+"."+btn.className; 
			}
			
			var Lno = Math.floor(mcode/1000);
			var uno = Math.floor(mcode%100);
			
			link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/U"+uno+"/";	
			
			if( $(btn).hasClass("mp4") )	{ //동영상만 media폴더로 경로변경.(20201117)
				link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/media/mp4/";
			}

		}
		else{
			
			//단원 및 권별 공통 다운로드 구현
			filename = btn.innerText.replace(/\s/gi, "")+"."+btn.className;
			
			//if(filename.indexOf("PDF") > -1) filename += ".pdf";
			//else filename += ".hwp";
			
			if(common =="1"){ //단원 별 pds폴더 경로
				var Lno = parseInt(btn.value.split("_")[0]);
				
				if(Ui.src_code=="abc" && Ui.sbj_code == "sci"){										
					var subTitle = btn.innerText.replace(/\s/gi, "");
					var rName = ["PDF","(ZIP)"];					
					for(var i=0;i<rName.length;i++){						
						subTitle = subTitle.replace(rName[i],"");						
					}					
					filename = subTitle+Ui.grade+"-"+Ui.semester+"-"+Pds.Lno+"."+btn.className;
				}else{
					filename = Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+"_"+Pds.Lno+"단원_"+filename;
				}
				link = "./"+Ui.bookURL+"/L"+Lno+"/pds_data/";
			}
			else if(common =="2"){ //권별 pds폴더 경로
				
				if(Ui.sbj_code == "soc"){
					var subTitle = "";
					//(교육과정 --> 사회과_교육과정),	(평가기준 --> 사회과_평가기준), (지도서총론 --> 사회3-1_지도서총론), (연간지도계획--> 사회3_연간지도계획)
					var bookName = [Ui.sbj_ref[Ui.sbj_code]+"과",Ui.sbj_ref[Ui.sbj_code]+"과",Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester,Ui.sbj_ref[Ui.sbj_code]+Ui.grade];					
					
					$.each( Pds.commonDatas.now.Book, function(idx, Book) {						
						var title = Book.replace(/\s/gi, "");
						if(filename == title){
							subTitle =  bookName[idx];
						}						
					});
					filename = subTitle+"_"+filename;
					//filename = Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"_"+filename;
				}else if(Ui.src_code=="abc" && Ui.sbj_code == "mat"){					
					//(2015 개정 교육과정 --> 2015개정교육과정31),	(성취기준 --> 성취기준31),  (학기 지도 계획--> 학기지도계획31)					
					filename = btn.innerText.replace(/\s/gi, "")+Ui.grade+Ui.semester+"."+btn.className;					
				}else if(Ui.src_code=="abc" && Ui.sbj_code == "sci"){										
					if(btn.innerText.replace(/\s/gi, "") == "교육과정"){
						filename = "2015과학과_개정_"+filename;					
					}else{
						filename = Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+"_"+filename;
					}
				}else{
					filename = Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+"_"+filename;
				}
				
				
				link = "./"+Ui.bookURL+"/comm/pds_data/";
			}
			else if(common =="3"){ //사회과목 (1_2)
				var v = btn.value.split("_");
				filename = filename.replace(" soc", "");
				
				filename = Ui.sbj_ref[Ui.sbj_code]+Ui.grade+"-"+Ui.semester+"_"+v[0]+"단원_"+filename;
				link = "./"+Ui.bookURL+"/L"+v[0]+"/pds_data/";	
			}
			down_name = filename;
		}

		link += filename;
		
		//console.log("link: ", link);
		//console.log("filename: ", filename);

		//실행 프레임웍 함수 호출.
		//if(window.APP){
		if(window.APP && btn.className !="zip") {		
			if(btn.className =="mp4"){
				//레이어 실행
				Pds.videoOpen(link,down_name);
			}else{
				window.APP.openFile(link);
				//console.log("프레임웍 바로열기:", btn.className);			
			}
			// if(btn.dataset.idx == 1){//open
			// 	if(btn.className =="mp4"){
			// 		//레이어 실행
			// 		Pds.videoOpen(link,down_name);
			// 	}else{
			// 		window.APP.openFile(link);
			// 		console.log("프레임웍 바로열기:", btn.className);			
			// 	}
			// }else{//down
			// 	var this_a = document.createElement("a");	
			// 	$(this_a).prop({'href': link, 'download': down_name })[0].click();
			// 	console.log("웹 다운로드:", btn.className);
			// }	
		}else{
				
			if(btn.dataset.idx == 1 && btn.className =="mp4"){
				Pds.videoOpen(link,down_name);	
			}else{
				var this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': down_name })[0].click();
				//console.log("웹 다운로드:", btn.className);
			}	
		}	
				
		//	}
		/*
		}else{
			if(window.APP && (btn.className !="mp4" && btn.className !="zip")) {		
				window.APP.openFile(link);
				console.log("프레임웍 바로열기:", btn.className);			
			}
			else {
				var this_a = document.createElement("a");	
				$(this_a).prop({'href': link, 'download': down_name })[0].click();
				console.log("웹 다운로드:", btn.className);
			}
		}
		*/
		
	},
	
	resetEventHandeler : function(){
		
		//홈으로 이동..
		$("#page_pds>header>button.go_home").on("click", function(){
			Ui.switchScene(Ui.oldScene);
		});
		
		$("#page_pds>header>div>button.go_std").on("click", function(){				
			Ui.switchScene("std");
		});
		
		$("#page_pds>header>div>button.go_ebook").on("click", function(){
			Ui.switchScene("ebook");
		});
		
		$("#page_pds>header>div>button.go_sbook").on("click", function(){
			Ui.switchScene("sbook");
		});
		if(Ui.isMidDan){//중단원 있는 경우
			$("#page_pds>header>button.menu_list").on("click", function(){				
				$(this).next().slideToggle("fast");
				$(this).toggleClass("on");
			});
		}	
		
		
	},
	//비디오
	videoOpen :function(link,down_name){
		var title = down_name.split(".");
		$("#popup>div.popcon>header>h4").text(title[0]);
		//console.log("link",link);
		//console.log("down_name",down_name);
		
		var v_tag = '<div id="book-video" class="video-control" style="width:1511px; height:850px;">';
			v_tag +='	<div class="poster"></div>';
			v_tag +='	<div class="start-btn" data-button=""></div>';
			v_tag +='	<div class="caption">';
			v_tag +='		<div class="caption-text"></div>';
			v_tag +='	</div>';
			v_tag +='	<div class="video-player">';
			v_tag +='		<div class="player-wrap">';
			v_tag +='			<div class="play-btn" title="재생"></div>';
			v_tag +='			<div class="pause-btn" title="일시정지"></div>';
			v_tag +='			<div class="stop-btn" title="정지"></div>';
			v_tag +='			<div class="progress range-slider" value="0">';
			v_tag +='				<div class="line"></div>';
			v_tag +='				<div class="bar"></div>';
			v_tag +='			</div>';
			v_tag +='			<div class="volume-btn" title="볼륨"></div>';
			v_tag +='			<div class="volume-progress range-slider" value="0">';
			v_tag +='				<div class="line"></div>';
			v_tag +='				<div class="bar"></div>';
			v_tag +='			</div>';										
			v_tag +='			<div class="start-time">00:00</div>';
			v_tag +='			<div class="end-time">00:00</div>';										
			v_tag +='			<div class="fullscreen-btn" title="전체">전체</div>';
			v_tag +='			<div class="caption-btn" title="자막">자막</div>';
			v_tag +='		</div>';
			v_tag +='	</div>';
			v_tag +='</div>';

		$("#popup>div.popcon>section").html(v_tag);		
		//console.log(Ui.bookURL+'/L'+Ebk.Lno+'/pds_data/U'+Ebk.uno+'/');
		
		$("#book-video .progress, #book-video .volume-progress").rangeSlider({
			arrow:'left',
			min: 0,
			max: 1
		});
		$("#book-video .start-btn, #book-video .play-btn, #book-video .pause-btn, #book-video .stop-btn").button();
		$("#book-video .volume-btn, #book-video .fullscreen-btn, #book-video .caption-btn").button({toggle: true});	

		$("#book-video").videoControl({
			src: link,								
			title: title[0],
			player: true,
			useRootPath: false
		});
		
		$("#popup").fadeIn(200).find("div.popcon").fadeIn(500);			
		Popup.startTimer=setTimeout(function (){
			$("#book-video").videoControl("play");							
			$("#book-video").find(".start-btn").append('<span></span>');
			if(!isMobile) {
				$("#book-video").find(".start-btn").on(click, function ( e ) {
					if(!$("#book-video").is(".playing")) {
						$("#book-video").videoControl("play");
					} else {
						$("#book-video").videoControl("pause");
					}
				});
			} else {
				$("#book-video").find(".start-btn > span").on(click, function ( e ) {
					if(!$("#book-video").is(".playing")) {
						$("#book-video").videoControl("play");
					} else {
						$("#book-video").videoControl("pause");
					}
				});
			}
		},500);	
									
		
		//console.log("width",$("#popup>div.popcon>section>div").width());
		$("#popup>div.popcon>section").css({"width": $("#popup>div.popcon>section>div").width(), "height" : $("#popup>div.popcon>section>div").height(),"overflow":"hidden"});
		$("#popup>div.popcon").css({"width": "auto","height": "auto"});
		$("#popup>div.popcon>section>#book-video").css({"left":0});
	}
	
}  //Pds 객체 끝.



// 2020.11.20  복수파일 팝업시 네이밍이 길어서 sunstring(6)으로 앞자리를 잘랐는데... 제거하여 모든 문자열로 표시함. Pds.getRows()
// 2020..11.20 가로문자 들어가면.. 다운로드 네이밍에서 mcode가 앞에 붙어서 나오는 문제... ( 정규식문제로 조건문이 오류가 나는듯해서 match함수에서 indexOf함수로 바꿈)
// 2020.11.21 단원 및 권별 공통 다운로드 replace 빈값 모두 제거하기위해 정규식으로 수정, 멀티미디어자료 위치 이동(단원폴더 열기 위로)
// 2020.11.21 단원 공통 사회 네이밍 수정 584라인 배열 인덱스에 따라 앞 네이밍 규칙 수정
// 2020.11.22 진도명 배열 0 값만 출력 및 띄어쓰기
// 2020.11.24 멀티미디어 자료 폴더열기 soc만 mp4까지 열리게 수정
// 2020.11.28 sci 차시번호 다시 지정, mat 학기 공통자료 파일명 규칙 수정.sci 권 단원 다운파일명 수정 
// 2022.03.14 교과부수정 자료실 앱일 경우  클릭 무조건 open, 웹 다운