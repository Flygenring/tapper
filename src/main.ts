import {createApp} from 'vue'
import './style.css'
import App from './App.vue'

createApp(App).mount('#root')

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
