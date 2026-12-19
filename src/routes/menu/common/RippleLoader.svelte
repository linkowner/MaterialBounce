<script lang="ts">import "@material/web/progress/circular-progress.js"; const {size=24}=$props();</script>
<md-circular-progress aria-label="Loading" indeterminate style={`--md-circular-progress-size:${Math.min(size,28)}px`}></md-circular-progress>
