<script lang="ts">
	/**
	 * Renders a logo that get back to main website.
	 */
	export default {};
</script>

<script lang="ts" setup>
  import logo from "../../assets/img/logo.svg";
  import label from "../../assets/img/label.svg";
  import config from "../config";
</script>

<template>
  <div class="bb-main-logo">
    <a class="bb-main-logo-link" :href="config.mainWebsiteUrl">
      <img class="logo" :src="logo"/>
      <img class="label" :src="label">
    </a>
  </div>
</template>

<style lang="scss">
	.bb-main-logo {
		margin-left: auto;
    margin-right: auto;
	}
  .bb-main-logo-link {
    display: flex;
    align-items: flex-end;
  }
  @media screen and (max-width: 920px) {
    .label{
      display: none;
    }
  }
  @media screen and (max-width: 460px) {
    .logo{
      width: 100%;
    }
  }
  @media screen and (max-width: 330px) {
    .logo{
      display: none;
    }
  }
</style>