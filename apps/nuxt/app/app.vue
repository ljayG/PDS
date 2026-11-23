<script setup lang="ts">
import { Button } from "@acme/ui-vue/button";
// Nuxt 자동 import 대신 명시적으로 가져온다(ESLint no-undef가 자동 import를 모른다).
import { useHead } from "#imports";

useHead({ title: "PDS Nuxt", htmlAttrs: { lang: "ko" } });
</script>

<template>
  <main>
    <Button>PDS</Button>
  </main>
</template>
