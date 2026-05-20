<template>
  <div class="chat-page">
    <el-row :gutter="16">
      <el-col :span="7">
        <el-card>
          <template #header>
            <span class="module-title">咨询对象</span>
          </template>
          <el-scrollbar height="460px">
            <div
              v-for="item in contacts"
              :key="item.userId"
              :class="['contact-item', { active: item.userId === activeContactId }]"
              @click="selectContact(item.userId)"
            >
              <div class="line-1">{{ item.username }}</div>
              <div class="line-2">{{ roleLabelMap[item.roleCode] || item.roleCode }}</div>
            </div>
          </el-scrollbar>
        </el-card>
      </el-col>

      <el-col :span="17">
        <el-card>
          <template #header>
            <div class="header-row">
              <span class="module-title">
                {{ activeContact ? `与 ${activeContact.username} 在线咨询` : '在线咨询' }}
              </span>
              <el-button size="small" @click="reloadCurrentHistory">刷新会话</el-button>
            </div>
          </template>

          <el-scrollbar height="360px" v-loading="chatLoading">
            <div v-if="chatMessages.length > 0" class="message-list">
              <div
                v-for="msg in chatMessages"
                :key="msg.id"
                :class="['chat-bubble', isMine(msg) ? 'mine' : 'other']"
              >
                <p class="chat-content">{{ msg.content }}</p>
                <p class="chat-time">{{ msg.createdAt }}</p>
              </div>
            </div>
            <el-empty v-else :image="emptyImage" description="暂无聊天记录" />
          </el-scrollbar>

          <div class="chat-input">
            <el-input
              v-model="draftMessage"
              type="textarea"
              :rows="3"
              :maxlength="500"
              show-word-limit
              placeholder="请输入咨询内容"
            />
            <div class="actions">
              <el-button type="primary" :loading="sendLoading" @click="sendChat">发送</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-16">
      <template #header>
        <div class="header-row">
          <span class="module-title">站内信列表</span>
          <el-button size="small" @click="loadInbox">刷新消息</el-button>
        </div>
      </template>

      <el-table v-loading="inboxLoading" :data="inboxList">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无站内消息" />
        </template>
        <el-table-column prop="senderUsername" label="发送人" width="120" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="messageTagType(row.msgType)">{{ messageTypeLabel(row.msgType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="内容" min-width="320" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="时间" min-width="170" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-button v-if="row.readFlag === 0" link type="primary" @click="markRead(row.id)">标记已读</el-button>
            <el-tag v-else type="success">已读</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  chatContactsApi,
  chatHistoryApi,
  pageMessageApi,
  readMessageApi,
  sendChatApi,
  type ChatContactItem,
  type MessageItem
} from '@/api/message';
import { useMessageStore } from '@/store/message';
import { useUserStore } from '@/store/user';
import { labelMessageType } from '@/utils/labels';

const roleLabelMap: Record<string, string> = {
  student: '学生',
  teacher: '教师',
  admin: '管理员'
};

const userStore = useUserStore();
const messageStore = useMessageStore();

const contacts = ref<ChatContactItem[]>([]);
const activeContactId = ref<number | null>(null);
const chatMessages = ref<MessageItem[]>([]);
const inboxList = ref<MessageItem[]>([]);
const draftMessage = ref('');
const chatLoading = ref(false);
const inboxLoading = ref(false);
const sendLoading = ref(false);

let removeSocketListener: (() => void) | null = null;

const activeContact = computed(
  () => contacts.value.find((item) => item.userId === activeContactId.value) || null
);

const currentUserId = computed(() => userStore.user?.id || 0);

const sortMessages = (list: MessageItem[]) =>
  [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

const isMine = (msg: MessageItem) => msg.senderId === currentUserId.value;

const messageTypeLabel = (type: string) => {
  return labelMessageType(type);
};

const messageTagType = (type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (type === 'NOTICE') return 'warning';
  if (type === 'REVIEW_RESULT') return 'success';
  if (type === 'CHAT') return 'primary';
  return 'info';
};

const loadContacts = async () => {
  const { data } = await chatContactsApi();
  if (data.code !== 200) {
    ElMessage.error(data.message || '联系人加载失败');
    return;
  }
  contacts.value = data.data || [];
  if (!activeContactId.value && contacts.value.length > 0) {
    activeContactId.value = contacts.value[0].userId;
    await loadHistory(activeContactId.value);
  }
};

const loadHistory = async (peerUserId: number) => {
  try {
    chatLoading.value = true;
    const { data } = await chatHistoryApi({ peerUserId, page: 1, size: 100 });
    if (data.code !== 200) {
      ElMessage.error(data.message || '会话加载失败');
      return;
    }
    chatMessages.value = sortMessages(data.data.list || []);
  } finally {
    chatLoading.value = false;
  }
};

const reloadCurrentHistory = async () => {
  if (!activeContactId.value) return;
  await loadHistory(activeContactId.value);
};

const loadInbox = async () => {
  try {
    inboxLoading.value = true;
    const { data } = await pageMessageApi({ page: 1, size: 50 });
    if (data.code !== 200) {
      ElMessage.error(data.message || '消息加载失败');
      return;
    }
    inboxList.value = data.data.list || [];
  } finally {
    inboxLoading.value = false;
  }
};

const selectContact = async (userId: number) => {
  activeContactId.value = userId;
  await loadHistory(userId);
};

const upsertChatMessage = (message: MessageItem) => {
  const peerId = activeContactId.value;
  if (!peerId) return;
  const relatedToCurrentSession =
    (message.senderId === currentUserId.value && message.receiverId === peerId) ||
    (message.senderId === peerId && message.receiverId === currentUserId.value);
  if (!relatedToCurrentSession) {
    return;
  }
  if (chatMessages.value.some((item) => item.id === message.id)) {
    return;
  }
  chatMessages.value = sortMessages([...chatMessages.value, message]);
};

const sendChat = async () => {
  if (!activeContactId.value) {
    ElMessage.warning('请先选择咨询对象');
    return;
  }
  const content = draftMessage.value.trim();
  if (!content) {
    ElMessage.warning('请输入消息内容');
    return;
  }

  const payload = {
    toUserId: activeContactId.value,
    content
  };

  try {
    sendLoading.value = true;
    const sentBySocket = messageStore.sendChatSocketMessage(payload);
    if (!sentBySocket) {
      const { data } = await sendChatApi(payload);
      if (data.code !== 200) {
        ElMessage.error(data.message || '发送失败');
        return;
      }
      upsertChatMessage(data.data);
    }
    draftMessage.value = '';
  } catch (_error) {
    ElMessage.error('发送失败');
  } finally {
    sendLoading.value = false;
  }
};

const markRead = async (id: number) => {
  const { data } = await readMessageApi(id);
  if (data.code !== 200) {
    ElMessage.error(data.message || '操作失败');
    return;
  }
  const target = inboxList.value.find((item) => item.id === id);
  if (target) target.readFlag = 1;
  await messageStore.fetchUnreadCount();
};

onMounted(async () => {
  await messageStore.initMessageChannel();
  await loadContacts();
  await loadInbox();
  removeSocketListener = messageStore.addSocketListener((event, data) => {
    if (event === 'CHAT_MESSAGE') {
      upsertChatMessage(data as MessageItem);
      return;
    }
    if (event === 'MESSAGE') {
      inboxList.value = [data as MessageItem, ...inboxList.value];
      return;
    }
    if (event === 'CHAT_ERROR') {
      ElMessage.error(data?.message || '聊天发送失败');
    }
  });
});

onUnmounted(() => {
  if (removeSocketListener) {
    removeSocketListener();
    removeSocketListener = null;
  }
});
</script>

<style scoped lang="scss">
.contact-item {
  padding: var(--ui-space-12);
  border-radius: var(--ui-radius-base);
  cursor: pointer;
  border: 1px solid transparent;

  .line-1 {
    color: var(--ui-text-primary);
    font-weight: 600;
  }

  .line-2 {
    margin-top: 4px;
    color: var(--ui-text-tertiary);
    font-size: var(--ui-font-size-sm);
  }
}

.contact-item + .contact-item {
  margin-top: var(--ui-space-8);
}

.contact-item.active {
  border-color: var(--ui-color-primary);
  background: var(--ui-bg-selected);
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-12);
}

.chat-bubble {
  width: fit-content;
  max-width: 72%;
  padding: var(--ui-space-12);
  border-radius: var(--ui-radius-base);
  border: 1px solid var(--ui-border-color);
  background: var(--ui-bg-card);
}

.chat-bubble.mine {
  margin-left: auto;
  background: var(--ui-bg-selected);
}

.chat-content {
  color: var(--ui-text-primary);
  white-space: pre-wrap;
}

.chat-time {
  margin-top: 6px;
  font-size: var(--ui-font-size-sm);
  color: var(--ui-text-tertiary);
}

.chat-input {
  margin-top: var(--ui-space-16);
}

.actions {
  margin-top: var(--ui-space-12);
  display: flex;
  justify-content: flex-end;
}

.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
