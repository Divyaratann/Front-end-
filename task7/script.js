(function () {
	function randomColor() {
		var r = Math.floor(Math.random() * 256);
		var g = Math.floor(Math.random() * 256);
		var b = Math.floor(Math.random() * 256);
		return 'rgb(' + r + ', ' + g + ', ' + b + ')';
	}

	function wireBackgroundButton() {
		var button = document.getElementById('colorToggleBtn');
		if (!button) return;
		button.addEventListener('click', function () {
			var color = randomColor();
			document.body.style.backgroundColor = color;
			var main = document.querySelector('.site-main');
			if (main) {
				main.style.backgroundColor = color;
			}
		});
	}

	function setStatus(message, isError) {
		var statusEl = document.getElementById('postsStatus');
		if (!statusEl) return;
		statusEl.className = 'api-status ' + (message ? (isError ? 'alert alert-danger' : 'alert alert-secondary') : '');
		statusEl.textContent = message || '';
		statusEl.setAttribute('data-error', isError ? 'true' : 'false');
	}

	function renderPosts(posts) {
		var list = document.getElementById('postsList');
		if (!list) return;
		list.innerHTML = '';
		list.setAttribute('aria-busy', 'false');

		posts.forEach(function (post) {
			var li = document.createElement('li');
			li.className = 'col';
			var card = document.createElement('div');
			card.className = 'card h-100 shadow-sm';
			var body = document.createElement('div');
			body.className = 'card-body';
			var title = document.createElement('h5');
			title.className = 'card-title';
			title.textContent = post.title;
			var text = document.createElement('p');
			text.className = 'card-text text-muted';
			text.textContent = post.body;
			body.appendChild(title);
			body.appendChild(text);
			card.appendChild(body);
			li.appendChild(card);
			list.appendChild(li);
		});
	}

	function fetchPosts() {
		var list = document.getElementById('postsList');
		if (!list) return;
		list.setAttribute('aria-busy', 'true');
		setStatus('Loading latest posts…');

		fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')
			.then(function (res) {
				if (!res.ok) throw new Error('Network response was not ok');
				return res.json();
			})
			.then(function (data) {
				renderPosts(data);
				setStatus('');
			})
			.catch(function (err) {
				setStatus('Failed to load posts. Please try again later.', true);
				var listEl = document.getElementById('postsList');
				if (listEl) listEl.setAttribute('aria-busy', 'false');
				console.error(err);
			});
	}

	function wireFormValidation() {
		var form = document.getElementById('contactForm');
		if (!form) return;

		var nameInput = document.getElementById('name');
		var emailInput = document.getElementById('email');
		var passwordInput = document.getElementById('password');
		var confirmPasswordInput = document.getElementById('confirmPassword');
		var ageInput = document.getElementById('age');
		var websiteInput = document.getElementById('website');
		var messageInput = document.getElementById('message');
		var termsInput = document.getElementById('terms');
		var statusEl = document.getElementById('formStatus');

		function setFieldError(input, message) {
			var errorId = input.getAttribute('aria-describedby');
			var errorEl = errorId ? document.getElementById(errorId) : null;
			if (message) {
				input.classList.add('is-invalid');
				input.setAttribute('aria-invalid', 'true');
				if (errorEl) errorEl.textContent = message;
				return false;
			} else {
				input.classList.remove('is-invalid');
				input.removeAttribute('aria-invalid');
				if (errorEl) errorEl.textContent = '';
				return true;
			}
		}

		function validateEmail(value) {
			var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			return re.test(String(value).toLowerCase());
		}

		function validatePassword(value) {
			if (!value || value.length < 8) return false;
			var hasLetter = /[A-Za-z]/.test(value);
			var hasNumber = /[0-9]/.test(value);
			return hasLetter && hasNumber;
		}

		function validateUrl(value) {
			if (!value) return true;
			try {
				var u = new URL(value);
				return u.protocol === 'http:' || u.protocol === 'https:';
			} catch (e) {
				return false;
			}
		}

		function runValidation() {
			var isValid = true;
			if (!nameInput.value.trim()) {
				isValid = setFieldError(nameInput, 'Please enter your full name.') && isValid;
			} else {
				setFieldError(nameInput);
			}

			if (!emailInput.value.trim() || !validateEmail(emailInput.value)) {
				isValid = setFieldError(emailInput, 'Enter a valid email address.') && isValid;
			} else {
				setFieldError(emailInput);
			}

			if (!validatePassword(passwordInput.value)) {
				isValid = setFieldError(passwordInput, 'Min 8 chars, include letters and numbers.') && isValid;
			} else {
				setFieldError(passwordInput);
			}

			if (confirmPasswordInput.value !== passwordInput.value || !confirmPasswordInput.value) {
				isValid = setFieldError(confirmPasswordInput, 'Passwords do not match.') && isValid;
			} else {
				setFieldError(confirmPasswordInput);
			}

			if (ageInput.value) {
				var ageNum = Number(ageInput.value);
				if (!(ageNum >= 1 && ageNum <= 120)) {
					isValid = setFieldError(ageInput, 'Age must be between 1 and 120.') && isValid;
				} else {
					setFieldError(ageInput);
				}
			} else {
				setFieldError(ageInput);
			}

			if (!validateUrl(websiteInput.value)) {
				isValid = setFieldError(websiteInput, 'Enter a valid URL starting with http(s)://') && isValid;
			} else {
				setFieldError(websiteInput);
			}

			if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
				isValid = setFieldError(messageInput, 'Message must be at least 10 characters.') && isValid;
			} else {
				setFieldError(messageInput);
			}

			if (!termsInput.checked) {
				var termsErrorEl = document.getElementById('termsError');
				if (termsErrorEl) termsErrorEl.textContent = 'You must accept the terms.';
				termsInput.setAttribute('aria-invalid', 'true');
				isValid = false;
			} else {
				var termsErrorEl2 = document.getElementById('termsError');
				if (termsErrorEl2) termsErrorEl2.textContent = '';
				termsInput.removeAttribute('aria-invalid');
			}

			return isValid;
		}

		function attachLiveValidation(input, validator, message) {
			if (!input) return;
			input.addEventListener('input', function () {
				if (!validator) return;
				var ok = validator();
				if (ok) setFieldError(input);
				else setFieldError(input, message);
			});
		}

		attachLiveValidation(nameInput, function(){ return !!nameInput.value.trim(); }, 'Please enter your full name.');
		attachLiveValidation(emailInput, function(){ return validateEmail(emailInput.value); }, 'Enter a valid email address.');
		attachLiveValidation(passwordInput, function(){ return validatePassword(passwordInput.value); }, 'Min 8 chars, include letters and numbers.');
		attachLiveValidation(confirmPasswordInput, function(){ return !!confirmPasswordInput.value && confirmPasswordInput.value === passwordInput.value; }, 'Passwords do not match.');
		attachLiveValidation(ageInput, function(){ if(!ageInput.value) return true; var n = Number(ageInput.value); return n>=1 && n<=120; }, 'Age must be between 1 and 120.');
		attachLiveValidation(websiteInput, function(){ return validateUrl(websiteInput.value); }, 'Enter a valid URL starting with http(s)://');
		attachLiveValidation(messageInput, function(){ return !!messageInput.value.trim() && messageInput.value.trim().length >= 10; }, 'Message must be at least 10 characters.');

		form.addEventListener('submit', function (e) {
			e.preventDefault();
			statusEl.textContent = '';
			var ok = runValidation();
			if (!ok) {
				statusEl.textContent = 'Please fix the errors and try again.';
				return;
			}
			statusEl.textContent = 'Thanks! Your message has been sent (demo).';
			form.reset();
			// Clear validation state after reset
			[nameInput, emailInput, passwordInput, confirmPasswordInput, ageInput, websiteInput, messageInput].forEach(function(inp){ setFieldError(inp); });
		});
	}

	document.addEventListener('DOMContentLoaded', function () {
		wireBackgroundButton();
		fetchPosts();
			wireFormValidation();
	});
})();


