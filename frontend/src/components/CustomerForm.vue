<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { normalizeCustomer, validateCustomer } from '@/services/customerValidation'
import { customerStatusLabels, customerStatuses, type CustomerFieldErrors, type CustomerInput } from '@/types/customer'

const props = defineProps<{
  initialCustomer?: CustomerInput
  saving: boolean
  fieldErrors: CustomerFieldErrors
}>()
const emit = defineEmits<{ save: [customer: CustomerInput]; cancel: [] }>()
const formElement = ref<HTMLFormElement>()
const form = reactive<CustomerInput>({
  firstName: props.initialCustomer?.firstName ?? '',
  lastName: props.initialCustomer?.lastName ?? '',
  email: props.initialCustomer?.email ?? '',
  phone: props.initialCustomer?.phone ?? '',
  company: props.initialCustomer?.company ?? '',
  status: props.initialCustomer?.status ?? 'LEAD',
})
const localErrors = ref<CustomerFieldErrors>({})
const errors = computed(() => ({ ...props.fieldErrors, ...localErrors.value }))

async function submit() {
  if (props.saving) return
  localErrors.value = validateCustomer(form)
  if (Object.keys(localErrors.value).length) {
    await nextTick()
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  emit('save', normalizeCustomer(form))
}
</script>

<template>
  <form ref="formElement" class="card customer-form" novalidate :aria-busy="saving" @submit.prevent="submit">
    <p class="muted">First name, last name, email, and status are required.</p>
    <fieldset :disabled="saving">
      <legend class="sr-only">Customer information</legend>
      <div class="form-grid">
        <div class="form-field">
          <label for="firstName">First name <span aria-hidden="true">*</span></label>
          <input id="firstName" v-model="form.firstName" name="firstName" autocomplete="given-name" required maxlength="100" :aria-invalid="!!errors.firstName" :aria-describedby="errors.firstName ? 'firstName-error' : undefined">
          <p v-if="errors.firstName" id="firstName-error" class="field-error">{{ errors.firstName }}</p>
        </div>
        <div class="form-field">
          <label for="lastName">Last name <span aria-hidden="true">*</span></label>
          <input id="lastName" v-model="form.lastName" name="lastName" autocomplete="family-name" required maxlength="100" :aria-invalid="!!errors.lastName" :aria-describedby="errors.lastName ? 'lastName-error' : undefined">
          <p v-if="errors.lastName" id="lastName-error" class="field-error">{{ errors.lastName }}</p>
        </div>
        <div class="form-field">
          <label for="email">Email <span aria-hidden="true">*</span></label>
          <input id="email" v-model="form.email" name="email" type="email" autocomplete="email" required maxlength="254" :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'email-error' : undefined">
          <p v-if="errors.email" id="email-error" class="field-error">{{ errors.email }}</p>
        </div>
        <div class="form-field">
          <label for="phone">Phone</label>
          <input id="phone" v-model="form.phone" name="phone" type="tel" autocomplete="tel" maxlength="40" :aria-invalid="!!errors.phone" :aria-describedby="errors.phone ? 'phone-error' : undefined">
          <p v-if="errors.phone" id="phone-error" class="field-error">{{ errors.phone }}</p>
        </div>
        <div class="form-field">
          <label for="company">Company</label>
          <input id="company" v-model="form.company" name="company" autocomplete="organization" maxlength="200" :aria-invalid="!!errors.company" :aria-describedby="errors.company ? 'company-error' : undefined">
          <p v-if="errors.company" id="company-error" class="field-error">{{ errors.company }}</p>
        </div>
        <div class="form-field">
          <label for="status">Status <span aria-hidden="true">*</span></label>
          <select id="status" v-model="form.status" name="status" required :aria-invalid="!!errors.status" :aria-describedby="errors.status ? 'status-error' : undefined">
            <option v-for="status in customerStatuses" :key="status" :value="status">{{ customerStatusLabels[status] }}</option>
          </select>
          <p v-if="errors.status" id="status-error" class="field-error">{{ errors.status }}</p>
        </div>
      </div>
    </fieldset>
    <div class="actions">
      <button type="submit" :disabled="saving">{{ saving ? 'Saving…' : 'Save customer' }}</button>
      <button type="button" class="secondary" :disabled="saving" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>
