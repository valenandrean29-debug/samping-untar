import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import './KiosAnimation.css'

const ANIMATION_MUSIC_TRACK = {
  title: 'Shape of My Heart',
  artist: 'Backstreet Boys',
  src: '/audio/shape-of-my-heart.mp3',
}

let activeAnimationAudio = null

function AnimationMusicPlayer() {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    let isMounted = true
    if (activeAnimationAudio && activeAnimationAudio !== audio) {
      activeAnimationAudio.pause()
      activeAnimationAudio.currentTime = 0
    }
    activeAnimationAudio = audio
    audio.currentTime = 0
    audio.play().catch(() => {
      if (isMounted) setIsPlaying(false)
    })
    return () => {
      isMounted = false
      audio.pause()
      audio.currentTime = 0
      if (activeAnimationAudio === audio) activeAnimationAudio = null
    }
  }, [])

  const togglePlayback = async () => {
    if (!ANIMATION_MUSIC_TRACK.src || !audioRef.current) return
    if (audioRef.current.paused) {
      try {
        await audioRef.current.play()
      } catch {
        setIsPlaying(false)
      }
    } else {
      audioRef.current.pause()
    }
  }

  return (
    <div className="kios-animation__mini-player" aria-label="Pemutar musik animasi">
      <span className="kios-animation__mini-player-art" aria-hidden="true">♫</span>
      <span className="kios-animation__mini-player-track">
        <span className="kios-animation__mini-player-label">SOUNDTRACK KIOS</span>
        <strong>{ANIMATION_MUSIC_TRACK.title}</strong>
        <span>{ANIMATION_MUSIC_TRACK.src ? ANIMATION_MUSIC_TRACK.artist : `${ANIMATION_MUSIC_TRACK.artist} · audio belum tersedia`}</span>
      </span>
      <button
        className="kios-animation__mini-player-toggle"
        type="button"
        onClick={togglePlayback}
        disabled={!ANIMATION_MUSIC_TRACK.src}
        aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
        title={ANIMATION_MUSIC_TRACK.src ? (isPlaying ? 'Jeda musik' : 'Putar musik') : 'File audio belum tersedia'}
      >
        <span aria-hidden="true">{isPlaying ? 'Ⅱ' : '▶'}</span>
      </button>
      {ANIMATION_MUSIC_TRACK.src && (
        <audio
          ref={audioRef}
          src={ANIMATION_MUSIC_TRACK.src}
          loop
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />
      )}
    </div>
  )
}

const LANDSCAPE_MAP = {
  width: 1287,
  height: 724,
  worldWidth: 2172,
  worldHeight: 724,
  panEnabled: true,
  scaleMode: 'contain',
  image: '/kios-animation-background-panoramic.png',
  kioskOrder: [
    'Ayam Geybok', 'Ayam Bakar Ojo Lali Tomang', 'Kantin Sahera Pak Kirno', 'Sate Bang Dopir',
    'Bakso & Soto Larissa Bahari', 'Nasi Goreng Namura', 'Nasi Goreng Pakde Har', 'Cemilan Mama Boyen', 'Soto Tangkar Imam',
    'Dkriuk Tanjung Gedong', 'Chicken Dinner', 'Ayam Dedy Jaya Bang Bestie', 'Mie Yamin Samping Untar',
    'Crisbar Ayam Crispy Bakar', 'RM Sakato Jaya', 'Kedai Ayam 23', 'Kedai Nurlela',
  ],
  hotspots: [
    [96, 72, 184, 208], [322, 65, 194, 215], [548, 78, 190, 198], [780, 78, 182, 198],
    [1002, 78, 190, 198], [1244, 78, 182, 198], [1462, 76, 186, 200], [1676, 76, 194, 202],
    [1896, 76, 220, 204],
    [86, 426, 184, 220], [340, 446, 182, 202], [598, 448, 184, 200], [852, 448, 182, 200],
    [1114, 442, 184, 204], [1374, 432, 196, 214], [1632, 444, 196, 204], [1906, 438, 216, 210],
  ],
  road: { student: { top: 288, bottom: 318 }, riders: [352, 405], cat: { top: 420, bottom: 440 } },
}
const MOBILE_PORTRAIT_MAP = {
  width: 1287,
  height: 1080,
  worldWidth: 2172,
  worldHeight: 1080,
  panEnabled: true,
  scaleMode: 'cover',
  zoom: 1.08,
  verticalAnchor: 'top',
  initialScroll: 'left',
  image: '/kios-animation-background-mobile.png',
  kioskOrder: [
    'Ayam Geybok', 'Ayam Bakar Ojo Lali Tomang', 'Kantin Sahera Pak Kirno', 'Sate Bang Dopir',
    'Bakso & Soto Larissa Bahari', 'Nasi Goreng Namura', 'Nasi Goreng Pakde Har', 'Cemilan Mama Boyen',
    'Soto Tangkar Imam', 'Dkriuk Tanjung Gedong', 'Chicken Dinner', 'Ayam Dedy Jaya Bang Bestie',
    'Mie Yamin Samping Untar', 'Crisbar Ayam Crispy Bakar', 'RM Sakato Jaya', 'Kedai Ayam 23', 'Kedai Nurlela',
  ],
  hotspots: [
    [96, 72, 184, 208], [322, 65, 194, 215], [548, 78, 190, 198], [780, 78, 182, 198],
    [1002, 78, 190, 198], [1244, 78, 182, 198], [1462, 76, 186, 200], [1676, 76, 194, 202],
    [1896, 76, 220, 204],
    [86, 790, 184, 206], [340, 810, 182, 186], [598, 812, 184, 184], [852, 812, 182, 184],
    [1114, 806, 184, 190], [1374, 796, 196, 200], [1632, 808, 196, 190], [1906, 802, 216, 196],
  ],
  road: {
    student: { top: 450, bottom: 500 },
    riders: [570, 620],
    cat: { top: 680, bottom: 720 },
  },
}
const STUDENTS = [
  '/assets/sprites/students/student-male-short-part.png',
  '/assets/sprites/students/student-male-wavy.png',
  '/assets/sprites/students/student-female-ponytail.png',
  '/assets/sprites/students/student-female-bob.png',
]
const STALL_HOTSPOTS = [
  [15, 52, 250, 300], [264, 48, 221, 300], [488, 72, 229, 280], [718, 72, 243, 280], [963, 62, 235, 290], [1200, 58, 213, 290], [1415, 60, 257, 290],
  [470, 624, 196, 307], [666, 625, 185, 305], [851, 615, 211, 315], [1062, 610, 181, 320], [1243, 610, 218, 320], [1461, 610, 211, 320],
  [239, 620, 229, 312], [18, 606, 218, 326],
]
const CAT_MEOW_FRAMES = {
  'black-cat': { x: 590, y: 287, width: 351, height: 468 },
  'orange-cat': { x: 641, y: 336, width: 281, height: 367 },
}
const ROAD_Y_RANGE = {
  student: { top: 380, bottom: 400 },
  riders: [460, 520],
  cat: { top: 580, bottom: 600 },
}

function createKiosScene(kiosks, map, onKioskSelect, onLoadProgress, onLoadComplete) {
  return class KiosRoadScene extends Phaser.Scene {
    constructor() { super('kios-road'); this.walkers = []; this.riders = []; this.hotspotNodes = []; this.hotspotsReady = false; this.meowContext = null; this.dragStart = null; this.approachInProgress = false }

    preload() {
      this.load.on('progress', (progress) => onLoadProgress(Math.round(progress * 100)))
      this.load.image('kios-road', map.image)
      STUDENTS.forEach((path, index) => this.load.spritesheet(`student-${index}`, path, { frameWidth: 40, frameHeight: 40 }))
      this.load.spritesheet('black-cat', '/assets/sprites/cats/black-cat.png', { frameWidth: 40, frameHeight: 40 })
      this.load.spritesheet('orange-cat', '/assets/sprites/cats/orange-cat.png', { frameWidth: 40, frameHeight: 40 })
      this.load.image('black-cat-meow', '/assets/sprites/cats/black-cat-meow.png')
      this.load.image('orange-cat-meow', '/assets/sprites/cats/orange-cat-meow.png')
      this.load.spritesheet('student-scooter-riders', '/assets/sprites/students/student-scooter-riders.png', { frameWidth: 887, frameHeight: 443 })
    }

    create() {
      this.background = this.add.image(0, 0, 'kios-road').setOrigin(0, 0).setDepth(0)
      Object.entries(CAT_MEOW_FRAMES).forEach(([key, frame]) => {
        this.textures.get(`${key}-meow`).add('pose', 0, frame.x, frame.y, frame.width, frame.height)
      })
      this.applyMapScale()
      if (map.panEnabled) {
        const worldWidth = map.worldWidth ?? map.width
        const initialScrollX = map.initialScroll === 'left'
          ? 0
          : (worldWidth * this.mapScaleX - this.scale.width / this.cameras.main.zoom) / 2
        this.cameras.main.setScroll(initialScrollX, this.cameras.main.scrollY)
      }
      this.createHotspots()
      this.createAnimations()
      this.createWalkers()
      this.createRiders()
      this.scale.on('resize', this.applyMapScale, this)
      this.input.setDefaultCursor('default')
      const canvas = this.game.canvas
      const startPan = (event) => {
        if (!map.panEnabled || !this.input.enabled || event.button !== 0 || !event.isPrimary) return
        this.dragStart = { pointerId: event.pointerId, clientX: event.clientX, scrollX: this.cameras.main.scrollX }
        canvas.setPointerCapture?.(event.pointerId)
      }
      const movePan = (event) => {
        if (!this.dragStart || this.dragStart.pointerId !== event.pointerId) return
        const deltaX = (event.clientX - this.dragStart.clientX)
          * (this.scale.width / canvas.getBoundingClientRect().width)
          / this.cameras.main.zoom
        if (Math.abs(deltaX) <= 8) return
        this.cameras.main.setScroll(this.dragStart.scrollX - deltaX, this.cameras.main.scrollY)
      }
      const stopPan = (event) => {
        if (!this.dragStart || (event?.pointerId != null && this.dragStart.pointerId !== event.pointerId)) return
        this.dragStart = null
      }
      canvas.addEventListener('pointerdown', startPan)
      canvas.addEventListener('pointermove', movePan)
      canvas.addEventListener('pointerup', stopPan)
      canvas.addEventListener('pointercancel', stopPan)
      canvas.addEventListener('lostpointercapture', stopPan)
      this.time.delayedCall(100, onLoadComplete)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        canvas.removeEventListener('pointerdown', startPan)
        canvas.removeEventListener('pointermove', movePan)
        canvas.removeEventListener('pointerup', stopPan)
        canvas.removeEventListener('pointercancel', stopPan)
        canvas.removeEventListener('lostpointercapture', stopPan)
        this.meowContext?.close()
      })
    }

    applyMapScale() {
      const scaleX = this.scale.width / map.width
      const scaleY = this.scale.height / map.height
      const uniformScale = map.scaleMode === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY)
      this.mapScaleX = uniformScale
      this.mapScaleY = uniformScale
      const worldWidth = map.worldWidth ?? map.width
      const worldHeight = map.worldHeight ?? map.height
      this.background?.setPosition(0, 0).setDisplaySize(worldWidth * this.mapScaleX, worldHeight * this.mapScaleY)
      this.cameras.main.setBounds(0, 0, worldWidth * this.mapScaleX, worldHeight * this.mapScaleY)
      this.cameras.main.setZoom(map.zoom ?? 1)
      const cameraHeight = this.scale.height / this.cameras.main.zoom
      const verticalOverflow = Math.max(0, worldHeight * uniformScale - cameraHeight)
      const verticalScroll = map.verticalAnchor === 'top' ? 0 : verticalOverflow / 2
      this.cameras.main.setScroll(this.cameras.main.scrollX, verticalScroll)
      if (this.hotspotsReady) {
        this.hotspotNodes.forEach((node) => node.destroy())
        this.hotspotNodes = []
        this.createHotspots()
      }
      if (this.walkers.length) {
        this.walkers.forEach((walker) => {
          const scale = walker.isMeowing ? walker.meowScale : walker.baseScale
          walker.sprite
            .setPosition(walker.x * this.mapScaleX, walker.y * this.mapScaleY)
            .setScale(scale * this.mapScaleX, scale * this.mapScaleY)
        })
      }
      this.riders.forEach((rider) => rider.sprite
        .setPosition(rider.x * this.mapScaleX, rider.y * this.mapScaleY)
        .setScale(rider.baseScale * this.mapScaleX, rider.baseScale * this.mapScaleY))
    }

    createHotspots() {
      const hotspots = map.hotspots ?? STALL_HOTSPOTS
      const orderedKiosks = map.kioskOrder
        ? map.kioskOrder.map((name) => kiosks.find((kiosk) => kiosk.name === name)).filter(Boolean)
        : kiosks
      orderedKiosks.slice(0, hotspots.length).forEach((kiosk, index) => {
        const [x, y, width, height] = hotspots[index]
        const hitArea = this.add.rectangle((x + width / 2) * this.mapScaleX, (y + height / 2) * this.mapScaleY, width * this.mapScaleX, height * this.mapScaleY, 0xffffff, 0.001)
          .setDepth(5).setInteractive({ useHandCursor: true })
        hitArea.on('pointerover', () => this.input.setDefaultCursor('pointer'))
        hitArea.on('pointerout', () => this.input.setDefaultCursor('default'))
        hitArea.on('pointerup', (pointer) => {
          const dragDistance = Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY)
          if (map.panEnabled && dragDistance > 8) return
          this.sendStudentToKiosk(kiosk, x, y, width, height, onKioskSelect)
        })
        this.hotspotNodes.push(hitArea)
      })
      this.hotspotsReady = true
    }

    sendStudentToKiosk(kiosk, x, y, width, height, onKioskSelect) {
      if (this.approachInProgress) return

      const students = this.walkers.filter((walker) => walker.group === 'student' && !walker.isApproaching && !walker.isWaiting)
      if (students.length === 0) {
        onKioskSelect(kiosk)
        return
      }

      const kioskCenterX = x + width / 2
      const kioskCenterY = y + height / 2
      const kioskIsInTopRow = kioskCenterY < (map.worldHeight ?? map.height) / 2
      const approachY = kioskIsInTopRow ? y + height + 20 : y - 20
      const worldHeight = map.worldHeight ?? map.height
      const safeTargetY = Phaser.Math.Clamp(approachY, 24, worldHeight - 24)
      const camera = this.cameras.main
      const visibleLeft = camera.scrollX / this.mapScaleX
      const visibleRight = (camera.scrollX + this.scale.width / camera.zoom) / this.mapScaleX
      const visibleStudents = students.filter((walker) => walker.x >= visibleLeft && walker.x <= visibleRight)
      const candidates = visibleStudents.length ? visibleStudents : students
      const student = candidates.reduce((closest, walker) => {
        const currentDistance = Phaser.Math.Distance.Between(walker.x, walker.y, kioskCenterX, safeTargetY)
        const closestDistance = Phaser.Math.Distance.Between(closest.x, closest.y, kioskCenterX, safeTargetY)
        return currentDistance < closestDistance ? walker : closest
      })

      this.approachInProgress = true
      this.pendingApproachWalker = student
      student.isApproaching = true
      student.approachKiosk = kiosk
      student.approachCallback = onKioskSelect
      student.target = [kioskCenterX, safeTargetY]
      student.speed = Math.max(student.baseSpeed, 150)
    }

    resumeAfterKioskDialog() {
      const walker = this.pendingApproachWalker
      if (!walker) {
        this.approachInProgress = false
        return
      }
      if (!walker.sprite.active) {
        this.pendingApproachWalker = null
        this.approachInProgress = false
        return
      }

      walker.isWaiting = false
      walker.approachKiosk = null
      walker.approachCallback = null
      walker.speed = walker.baseSpeed
      walker.target = this.randomRoadPoint('student')
      this.pendingApproachWalker = null
      this.approachInProgress = false
    }

    createAnimations() {
      const rows = { down: 0, left: 1, right: 2, up: 3 }
      Object.entries(rows).forEach(([direction, row]) => {
        STUDENTS.forEach((_, i) => this.anims.create({
          key: `student-${i}-${direction}`,
          // Match the cat cadence so each foot pose stays readable.
          frames: this.anims.generateFrameNumbers(`student-${i}`, { start: row * 4, end: row * 4 + 3 }),
          frameRate: 6,
          repeat: -1,
        }))
        ;['black-cat', 'orange-cat'].forEach((key) => this.anims.create({ key: `${key}-${direction}`, frames: this.anims.generateFrameNumbers(key, { start: row * 4, end: row * 4 + 3 }), frameRate: 6, repeat: -1 }))
      })
      this.anims.create({ key: 'scooter-rider-male-ride', frames: this.anims.generateFrameNumbers('student-scooter-riders', { start: 0, end: 1 }), frameRate: 8, repeat: -1 })
      this.anims.create({ key: 'scooter-rider-female-ride', frames: this.anims.generateFrameNumbers('student-scooter-riders', { start: 2, end: 3 }), frameRate: 8, repeat: -1 })
    }

    randomRoadPoint(group) {
      const lanes = map.road ?? ROAD_Y_RANGE
      const lane = group === 'student' ? lanes.student : lanes.cat
      const worldWidth = map.worldWidth ?? map.width
      return [Phaser.Math.Between(32, worldWidth - 32), Phaser.Math.Between(lane.top, lane.bottom)]
    }

    createWalkers() {
      for (let i = 0; i < 6; i += 1) {
        const [x, y] = this.randomRoadPoint('student')
        const studentIndex = i % STUDENTS.length
        const sprite = this.add.sprite(x * this.mapScaleX, y * this.mapScaleY, `student-${studentIndex}`).setOrigin(0.5, 0.88).setScale(2 * this.mapScaleX, 2 * this.mapScaleY).setDepth(20 + y / map.height)
        sprite.play(`student-${studentIndex}-down`)
        const speed = 55 + (i % 3) * 8
        this.walkers.push({ sprite, group: 'student', index: studentIndex, direction: 'down', x, y, target: this.randomRoadPoint('student'), speed, baseSpeed: speed, baseScale: 2 })
      }
      ;['black-cat', 'orange-cat'].forEach((key, i) => {
        const [x, y] = this.randomRoadPoint('cat')
        const sprite = this.add.sprite(x * this.mapScaleX, y * this.mapScaleY, key).setOrigin(0.5, 0.78).setScale(1.05 * this.mapScaleX, 1.05 * this.mapScaleY).setDepth(18 + y / map.height)
        sprite.play(`${key}-down`)
        const walker = { sprite, group: key, index: 0, direction: 'down', x, y, target: this.randomRoadPoint('cat'), speed: 32 + i * 4, isMeowing: false, baseScale: 1.05, meowScale: 42 / Math.max(CAT_MEOW_FRAMES[key].width, CAT_MEOW_FRAMES[key].height) }
        sprite.setInteractive({ useHandCursor: true })
        sprite.on('pointerdown', () => this.startCatMeow(walker))
        sprite.on('pointerover', () => this.input.setDefaultCursor('pointer'))
        sprite.on('pointerout', () => this.input.setDefaultCursor('default'))
        this.walkers.push(walker)
      })
    }

    createRiders() {
      const lanes = map.road?.riders ?? ROAD_Y_RANGE.riders
      const worldWidth = map.worldWidth ?? map.width
      const riders = [
        { type: 'male', x: 112, direction: 1, lane: 0, speed: 86 },
        { type: 'female', x: worldWidth - 112, direction: -1, lane: 1, speed: 96 },
      ]
      riders.forEach((riderSetup) => {
        const rider = {
          ...riderSetup,
          y: lanes[riderSetup.lane],
          baseScale: 0.18,
        }
        rider.sprite = this.add.sprite(rider.x * this.mapScaleX, rider.y * this.mapScaleY, 'student-scooter-riders')
          .setOrigin(0.5, 0.88)
          .setScale(rider.baseScale * this.mapScaleX, rider.baseScale * this.mapScaleY)
          .setFlipX(rider.direction < 0)
          .setDepth(19 + rider.y / map.height * 5)
        rider.sprite.play(`scooter-rider-${rider.type}-ride`)
        this.riders.push(rider)
      })
    }

    playMeowSound() {
      const AudioContextType = window.AudioContext || window.webkitAudioContext
      if (!AudioContextType) return
      this.meowContext ??= new AudioContextType()
      const context = this.meowContext
      if (context.state === 'suspended') context.resume()

      const now = context.currentTime
      const volume = context.createGain()
      volume.gain.setValueAtTime(0.0001, now)
      volume.gain.exponentialRampToValueAtTime(0.16, now + 0.055)
      volume.gain.setValueAtTime(0.12, now + 0.22)
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.82)
      volume.connect(context.destination)

      ;[
        { type: 'triangle', start: 560, peak: 880, end: 390, gain: 1 },
        { type: 'sine', start: 1120, peak: 1760, end: 780, gain: 0.2 },
      ].forEach((tone) => {
        const oscillator = context.createOscillator()
        const partialVolume = context.createGain()
        oscillator.type = tone.type
        oscillator.frequency.setValueAtTime(tone.start, now)
        oscillator.frequency.exponentialRampToValueAtTime(tone.peak, now + 0.14)
        oscillator.frequency.exponentialRampToValueAtTime(tone.end, now + 0.8)
        partialVolume.gain.value = tone.gain
        oscillator.connect(partialVolume)
        partialVolume.connect(volume)
        oscillator.start(now)
        oscillator.stop(now + 0.84)
      })
    }

    startCatMeow(walker) {
      if (walker.isMeowing) return
      walker.isMeowing = true
      const { sprite, group } = walker
      const meowScale = walker.meowScale
      sprite.anims.stop()
      sprite.setTexture(`${group}-meow`, 'pose')
        .setOrigin(0.5, 1)
        .setScale(meowScale * this.mapScaleX, meowScale * this.mapScaleY)
        .setPosition(walker.x * this.mapScaleX, walker.y * this.mapScaleY)
        .setDepth(18 + walker.y / map.height * 5)
      this.playMeowSound()

      this.time.delayedCall(1800, () => {
        if (!sprite.active) return
        walker.isMeowing = false
        sprite.setTexture(group)
          .setOrigin(0.5, 0.78)
          .setScale(walker.baseScale * this.mapScaleX, walker.baseScale * this.mapScaleY)
          .play(`${group}-${walker.direction}`)
      })
    }

    update(_time, delta) {
      const step = Math.min(delta / 1000, 0.05)
      this.walkers.forEach((walker) => {
        const { sprite } = walker
        if (walker.isMeowing || walker.isWaiting) return
        let dx = walker.target[0] - walker.x
        let dy = walker.target[1] - walker.y
        let distance = Math.hypot(dx, dy)
        if (distance < (walker.isApproaching ? 8 : 16)) {
          if (walker.isApproaching) {
            walker.x = walker.target[0]
            walker.y = walker.target[1]
            walker.isApproaching = false
            walker.isWaiting = true
            sprite.setPosition(walker.x * this.mapScaleX, walker.y * this.mapScaleY)
            sprite.setDepth(18 + walker.y / map.height * 5)
            this.time.delayedCall(360, () => {
              if (!sprite.active) return
              const selectedKiosk = walker.approachKiosk
              const selectKiosk = walker.approachCallback
              // Keep the student at the kiosk while the next page is loading.
              // If a details dialog opens instead, resume after that dialog closes.
              selectKiosk?.(selectedKiosk)
            })
            return
          }
          walker.target = this.randomRoadPoint(walker.group)
          dx = walker.target[0] - walker.x
          dy = walker.target[1] - walker.y
          distance = Math.hypot(dx, dy)
        }

        // Let walkers cross the full street while keeping their whole sprite clear of the kiosks.
        const direction = Math.abs(dx) > Math.abs(dy)
          ? (dx < 0 ? 'left' : 'right')
          : (dy < 0 ? 'up' : 'down')
        const travel = Math.min(walker.speed * step, distance)
        const lanes = map.road ?? ROAD_Y_RANGE
        const lane = walker.group === 'student' ? lanes.student : lanes.cat
        const safeDistance = Math.max(distance, 0.001)
        const worldWidth = map.worldWidth ?? map.width
        walker.x = Phaser.Math.Clamp(walker.x + (dx / safeDistance) * travel, 24, worldWidth - 24)
        const worldHeight = map.worldHeight ?? map.height
        walker.y = Phaser.Math.Clamp(
          walker.y + (dy / safeDistance) * travel,
          walker.isApproaching ? 24 : lane.top,
          walker.isApproaching ? worldHeight - 24 : lane.bottom,
        )
        if (walker.direction !== direction) {
          walker.direction = direction
          sprite.play(`${walker.group}-${direction}`)
        }
        const frameIndex = sprite.anims.currentFrame?.index ?? 0
        const bob = walker.group === 'student' ? ([0, -1, 0, 1][frameIndex % 4]) : 0
        sprite.setPosition(walker.x * this.mapScaleX, (walker.y + bob) * this.mapScaleY)
        sprite.setDepth(18 + walker.y / map.height * 5)
      })
      this.riders.forEach((rider) => {
        const worldWidth = map.worldWidth ?? map.width
        rider.x += rider.direction * rider.speed * step
        if (rider.x >= worldWidth - 112) {
          rider.x = worldWidth - 112
          rider.direction = -1
          rider.sprite.setFlipX(true)
        } else if (rider.x <= 112) {
          rider.x = 112
          rider.direction = 1
          rider.sprite.setFlipX(false)
        }
        rider.sprite
          .setPosition(rider.x * this.mapScaleX, rider.y * this.mapScaleY)
          .setDepth(19 + rider.y / map.height * 5)
      })
    }
  }
}

function KiosAnimation({ kiosks, onKioskSelect, isModalOpen = false }) {
  const mountRef = useRef(null)
  const selectRef = useRef(onKioskSelect)
  const gameRef = useRef(null)
  const modalOpenRef = useRef(isModalOpen)
  const [isLoading, setIsLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  const [isSmallScreen, setIsSmallScreen] = useState(() => window.matchMedia('(max-width: 900px) and (orientation: portrait)').matches)
  useEffect(() => { selectRef.current = onKioskSelect }, [onKioskSelect])
  useEffect(() => {
    const game = gameRef.current
    const wasModalOpen = modalOpenRef.current
    modalOpenRef.current = isModalOpen
    if (!game) return
    const canvas = mountRef.current?.querySelector('canvas')
    if (canvas) canvas.style.pointerEvents = isModalOpen ? 'none' : 'auto'
    const scene = game.scene.getScene('kios-road')
    if (scene?.input) scene.input.enabled = !isModalOpen
    if (wasModalOpen && !isModalOpen) scene?.resumeAfterKioskDialog?.()
  }, [isModalOpen, isSmallScreen])
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 900px) and (orientation: portrait)')
    const updateLayout = () => setIsSmallScreen(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateLayout)
    return () => mediaQuery.removeEventListener('change', updateLayout)
  }, [])
  useEffect(() => {
    const restoreAnimation = (event) => {
      if (!event.persisted) return
      const game = gameRef.current
      const scene = game?.scene.getScene('kios-road')
      scene?.resumeAfterKioskDialog?.()
      if (scene?.input) scene.input.enabled = !modalOpenRef.current
      const canvas = mountRef.current?.querySelector('canvas')
      if (canvas) canvas.style.pointerEvents = modalOpenRef.current ? 'none' : 'auto'
    }

    window.addEventListener('pageshow', restoreAnimation)
    return () => window.removeEventListener('pageshow', restoreAnimation)
  }, [])
  useEffect(() => {
    if (!mountRef.current) return undefined
    setIsLoading(true)
    setLoadProgress(0)
    const map = isSmallScreen ? MOBILE_PORTRAIT_MAP : LANDSCAPE_MAP
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: mountRef.current, width: map.width, height: map.height, backgroundColor: '#6f392d', pixelArt: true, roundPixels: true, render: { antialias: false, pixelArt: true, roundPixels: true }, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: map.width, height: map.height }, scene: createKiosScene(kiosks, map, (kiosk) => selectRef.current?.(kiosk), setLoadProgress, () => { setLoadProgress(100); setIsLoading(false) }), input: { activePointers: 3 } })
    gameRef.current = game
    return () => {
      gameRef.current = null
      game.destroy(true)
    }
  }, [kiosks, isSmallScreen])
  return (
    <div className={`kios-animation-panel${isSmallScreen ? ' is-mobile' : ''}`} id="kios-animation-panel" role="tabpanel" aria-labelledby="kios-animation-tab">
      <div className="kios-animation__stage">
        <div className="kios-animation__toolbar">
          <div className="kios-animation__notice" role="note">
            <span className="kios-animation__notice-icon" aria-hidden="true">i</span>
            <span>{isSmallScreen ? 'Ketuk kios untuk info, geser map ke kanan atau kiri.' : 'Klik kios untuk info, tarik map ke kiri atau kanan.'}</span>
          </div>
        </div>
        <div className={`kios-animation__frame${isLoading ? ' is-loading' : ''}`}>
          <div className="kios-animation__canvas" ref={mountRef} aria-label="Jalan kios pixel. Klik area kios untuk membuka kartu kios." />
          <AnimationMusicPlayer />
          {isLoading && (
            <div className="kios-animation__loading" role="status" aria-live="polite">
              <div className="kios-animation__loading-card">
                <span className="kios-animation__loading-icon" aria-hidden="true">✦</span>
                <strong>Menyiapkan suasana kios...</strong>
                <div className="kios-animation__progress" role="progressbar" aria-label="Memuat animasi kios" aria-valuemin="0" aria-valuemax="100" aria-valuenow={loadProgress}>
                  <span style={{ width: `${loadProgress}%` }} />
                </div>
                <span className="kios-animation__loading-percent">{loadProgress}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default KiosAnimation
