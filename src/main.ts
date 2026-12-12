import {createApp} from 'vue'
import App from './App.vue'
import './style.css'

document.addEventListener('gesturestart', (event) => {
	event.preventDefault()
})

document.addEventListener(
	'touchmove',
	(event) => {
		if(event.touches.length > 1) {
			event.preventDefault()
		}
	},
	{passive: false}
)

createApp(App).mount('#root')
