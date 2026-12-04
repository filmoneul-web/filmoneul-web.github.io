// 필름오늘 문의 폼: 입력 확인 후 구글 시트(Apps Script 웹 앱)로 보냄
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form) return;
  var msg = document.getElementById('form-msg');
  var due = document.getElementById('f-due');
  var flex = document.getElementById('f-due-flex');
  var btn = form.querySelector('.submit');

  function show(text, type) {
    msg.textContent = text;
    msg.className = 'form-msg' + (type ? ' ' + type : '');
  }

  // '협의 가능'을 고르면 날짜는 비워도 됨
  flex.addEventListener('change', function () { due.required = !flex.checked; });

  // 예산 칸: 숫자에 쉼표 자동 표시
  var budget = document.getElementById('f-budget');
  budget.addEventListener('input', function () {
    var digits = budget.value.replace(/[^\d]/g, '');
    budget.value = digits ? Number(digits).toLocaleString('ko-KR') : '';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var need = [
      ['f-name', '성함 또는 회사명을 입력해주세요.'],
      ['f-contact', '답변 받으실 이메일 또는 연락처를 입력해주세요.']
    ];
    for (var i = 0; i < need.length; i++) {
      var el = document.getElementById(need[i][0]);
      if (!el.value.trim()) { show(need[i][1], 'error'); el.focus(); return; }
    }
    if (!due.value && !flex.checked) { show('희망 납품일을 선택하거나 “협의 가능”을 체크해주세요.', 'error'); due.focus(); return; }
    if (!form.querySelector('input[name="category"]:checked')) { show('의뢰 분야를 하나 이상 선택해주세요.', 'error'); return; }
    var message = document.getElementById('f-message');
    if (!message.value.trim()) { show('의뢰 내용을 입력해주세요.', 'error'); message.focus(); return; }
    if (!document.getElementById('f-agree').checked) { show('개인정보 수집·이용에 동의해주세요.', 'error'); return; }

    var endpoint = form.getAttribute('data-endpoint');
    if (!endpoint) {
      show('문의 폼을 준비하고 있습니다. 지금은 manphist_co@naver.com 으로 메일 주세요.', 'error');
      return;
    }

    btn.disabled = true;
    show('보내는 중입니다…');
    var body = new URLSearchParams(new FormData(form));
    body.append('page', location.href);

    fetch(endpoint, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () {
        form.reset();
        due.required = true;
        show('문의가 접수되었습니다. 확인 후 빠르게 연락드리겠습니다. 감사합니다!', 'ok');
      })
      .catch(function () {
        show('전송에 실패했습니다. 잠시 후 다시 시도하시거나 manphist_co@naver.com 으로 메일 주세요.', 'error');
      })
      .then(function () { btn.disabled = false; });
  });
})();
